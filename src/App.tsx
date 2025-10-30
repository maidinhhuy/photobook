import React, { useState, useEffect } from 'react';
import PhotoDiary from './components/PhotoDiary';
import PhotoModal from './components/PhotoModal';
import UploadModal from './components/UploadModal';
import './App.css';

export interface Photo {
  id: string;
  url: string;
  title: string;
  description?: string;
  uploadDate: string;
  size: number;
  type: string;
}

// Function to generate title from filename
const generateTitleFromFilename = (filename: string): string => {
  // Remove extension
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
  
  // Handle timestamp format like "2025-10-28 17-17-48_3229"
  const timestampMatch = nameWithoutExt.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}-\d{2}-\d{2})_(\d+)$/);
  if (timestampMatch) {
    const [, date, time, number] = timestampMatch;
    const formattedDate = date.split('-').reverse().join('/'); // DD/MM/YYYY
    const formattedTime = time.replace(/-/g, ':'); // HH:MM:SS
    return `Khoảnh khắc ${number}`;
  }
  
  // For other filenames, just capitalize and clean up
  return nameWithoutExt
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
};

// Function to load default photos from public/images folder
const loadDefaultPhotos = async (): Promise<Photo[]> => {
  // List of all image files in the folder
  const allImageFiles = [
    '2025-10-28 17-17-48_3229.jpg',
    '2025-10-28 17-17-52_3230.jpg',
    '2025-10-28 17-17-56_3231.jpg',
    '2025-10-28 17-17-59_3232.jpg',
    '2025-10-28 17-18-03_3233.jpg',
    '2025-10-28 17-18-08_3234.jpg',
    '2025-10-28 17-18-11_3235.jpg',
    '2025-10-28 17-18-15_3236.jpg',
    '2025-10-28 17-18-18_3237.jpg',
    '2025-10-28 17-18-22_3238.jpg',
    '2025-10-28 17-23-18_3239.jpg',
    '2025-10-28 17-23-25_3240.jpg',
    '2025-10-28 17-23-32_3241.jpg',
    '2025-10-28 17-23-39_3242.jpg',
    '2025-10-28 17-23-46_3243.jpg',
    '2025-10-28 17-23-53_3244.jpg',
    '2025-10-28 17-24-00_3245.jpg',
    '2025-10-28 17-24-07_3246.jpg',
    '2025-10-28 17-24-14_3247.jpg',
    '2025-10-28 17-24-21_3248.jpg',
    '2025-10-28 17-24-28_3249.jpg',
    '2025-10-28 17-24-35_3250.jpg',
    '2025-10-28 17-24-42_3251.jpg',
    '2025-10-28 17-24-48_3252.jpg',
    '2025-10-28 17-24-55_3253.jpg',
    '2025-10-28 17-25-02_3254.jpg',
    '2025-10-28 17-25-09_3255.jpg',
    '2025-10-28 17-25-16_3256.jpg',
    '2025-10-28 17-25-23_3257.jpg',
    '2025-10-28 17-25-30_3258.jpg',
    '2025-10-28 17-25-38_3259.jpg',
    '2025-10-28 17-25-45_3260.jpg',
    '2025-10-28 17-25-52_3261.jpg',
    '2025-10-28 17-25-59_3262.jpg',
    '2025-10-28 17-26-06_3263.jpg',
    '2025-10-28 17-26-13_3264.jpg',
    '2025-10-28 17-26-20_3265.jpg',
    'sunset.svg',
    'ocean.svg', 
    'mountains.svg',
    'forest.svg'
  ];
  
  // Create a batch of promises to check images in parallel
  const imagePromises = allImageFiles.map(async (filename): Promise<Photo | null> => {
    const imageUrl = `/images/${filename}`;
    const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    
    try {
      // Check if image exists by trying to fetch it
      const response = await fetch(imageUrl, { method: 'HEAD' });
      if (response.ok) {
        const title = generateTitleFromFilename(filename);
        const estimatedSize = extension === '.svg' ? 1024 * 50 : 1024 * 800; // Estimate size
        
        // Extract date from filename for sorting
        const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}-\d{2}-\d{2})/);
        let uploadDate = new Date().toISOString();
        if (dateMatch) {
          const [, date, time] = dateMatch;
          const formattedDateTime = `${date}T${time.replace(/-/g, ':')}`;
          uploadDate = new Date(formattedDateTime).toISOString();
        }
        
        return {
          id: `gallery-${filename.replace(/[^a-zA-Z0-9]/g, '-')}-${Date.now()}`,
          url: imageUrl,
          title: title,
          description: `${filename}`,
          uploadDate: uploadDate,
          size: estimatedSize,
          type: extension === '.svg' ? 'image/svg+xml' : `image/${extension.substring(1)}`
        };
      }
    } catch (error) {
      console.log(`Could not load image: ${filename}`);
    }
    return null;
  });

  // Wait for all images to be checked and filter out nulls
  const results = await Promise.all(imagePromises);
  const validPhotos = results.filter((photo): photo is Photo => photo !== null);
  
  // Sort photos by date (newest first)
  validPhotos.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
  
  console.log(`Loaded ${validPhotos.length} photos from gallery`);
  return validPhotos;
};

function App() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load photos from localStorage and public/images folder on component mount
  useEffect(() => {
    const loadPhotos = async () => {
      let userPhotos: Photo[] = [];
      let defaultPhotos: Photo[] = [];

      // Load user photos from localStorage
      const savedPhotos = localStorage.getItem('photobook-photos');
      if (savedPhotos) {
        try {
          userPhotos = JSON.parse(savedPhotos);
        } catch (error) {
          console.error('Error loading photos from localStorage:', error);
        }
      }

      // Load default photos from public/images
      defaultPhotos = await loadDefaultPhotos();

      // Combine user photos (first) with gallery photos (last)
      const allPhotos = [...userPhotos, ...defaultPhotos];
      
      setPhotos(allPhotos);
      setLoading(false);
    };

    loadPhotos();
  }, []);

  // Save only user-uploaded photos to localStorage (not gallery photos)
  useEffect(() => {
    if (!loading) {
      const userPhotos = photos.filter(photo => !photo.id.startsWith('gallery-'));
      localStorage.setItem('photobook-photos', JSON.stringify(userPhotos));
    }
  }, [photos, loading]);

  const handleAddPhoto = (newPhoto: Omit<Photo, 'id' | 'uploadDate'>) => {
    const photo: Photo = {
      ...newPhoto,
      id: Date.now().toString(),
      uploadDate: new Date().toISOString(),
    };
    setPhotos(prev => [photo, ...prev]);
    setShowUploadModal(false);
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-book">
          <div className="book-spine"></div>
          <div className="book-cover"></div>
          <div className="loading-text">Đang mở nhật ký...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app diary-theme">
      <PhotoDiary 
        photos={photos}
        onPhotoClick={setSelectedPhoto}
        onUploadClick={() => setShowUploadModal(true)}
      />

      {selectedPhoto && (
        <PhotoModal
          photo={selectedPhoto}
          onClose={() => setSelectedPhoto(null)}
        />
      )}

      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onUpload={handleAddPhoto}
        />
      )}
    </div>
  );
}

export default App;