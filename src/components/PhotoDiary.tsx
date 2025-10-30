import React, { useState } from 'react';
import { BookOpen, Camera, Plus } from 'lucide-react';
import { Photo } from '../App';
import './PhotoDiary.css';

interface PhotoDiaryProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
  onUploadClick: () => void;
}

const PHOTOS_PER_PAGE = 9;

const PhotoDiary: React.FC<PhotoDiaryProps> = ({ photos, onPhotoClick, onUploadClick }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [isFlipping, setIsFlipping] = useState(false);
  
  const totalPages = Math.ceil(photos.length / PHOTOS_PER_PAGE);
  const startIndex = (currentPage - 1) * PHOTOS_PER_PAGE;
  const endIndex = startIndex + PHOTOS_PER_PAGE;
  const currentPhotos = photos.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    if (isFlipping) return;
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentPage(prev => Math.max(1, prev - 1));
      setIsFlipping(false);
    }, 300);
  };

  const handleNextPage = () => {
    if (isFlipping) return;
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentPage(prev => Math.min(totalPages, prev + 1));
      setIsFlipping(false);
    }, 300);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const groupPhotosByDate = (photos: Photo[]) => {
    const groups: { [key: string]: Photo[] } = {};
    photos.forEach(photo => {
      const date = formatDate(photo.uploadDate);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(photo);
    });
    return groups;
  };

  if (photos.length === 0) {
    return (
      <div className="diary-container">
        <div className="diary-book">
          <div className="diary-header">
            <div className="diary-title">
              <BookOpen size={32} />
              <h1>Chiang Mai 10/2025</h1>
            </div>
            <div className="diary-subtitle">
              Lưu giữ những khoảnh khắc đẹp
            </div>
          </div>
          
          <div className="empty-diary">
            <div className="empty-page">
              <Camera size={64} />
              <h2>Cuốn nhật ký còn trống</h2>
              <p>Hãy thêm những khoảnh khắc đầu tiên của bạn</p>
              <button 
                className="add-memory-btn"
                onClick={onUploadClick}
              >
                <Plus size={20} />
                Thêm kỷ niệm đầu tiên
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const photoGroups = groupPhotosByDate(currentPhotos);

  return (
    <div className="diary-container">
      <div className="diary-book">
        {/* Photos organized by date */}
        <div className={`diary-content ${isFlipping ? 'flipping' : ''}`}>
          {Object.entries(photoGroups).map(([date, datePhotos]) => (
            <div key={date} className="diary-entry">
              <div className="date-header">
                <h3>{'Chiang Mai 10/2025'}</h3>
                <div className="date-line"></div>
              </div>
              
              <div className="photo-grid">
                {datePhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="photo-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPhotoClick(photo);
                    }}
                  >
                    <div className="photo-polaroid">
                      <div className="photo-frame">
                        <img 
                          src={photo.url} 
                          alt={photo.title}
                          loading="lazy"
                        />
                      </div>
                      <div className="photo-caption">
                        <h4>{photo.title}</h4>
                        {photo.description && photo.description !== photo.title && (
                          <p>{photo.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Page turn areas - invisible click zones */}
        {totalPages > 1 && (
          <>
            {/* Left side click area for previous page */}
            {currentPage > 1 && (
              <div 
                className="page-turn-left"
                onClick={handlePrevPage}
                title="Trang trước"
              />
            )}
            
            {/* Right side click area for next page */}
            {currentPage < totalPages && (
              <div 
                className="page-turn-right"
                onClick={handleNextPage}
                title="Trang sau"
              />
            )}
            
            {/* Page indicator */}
            <div className="page-indicator">
              <span>{currentPage} / {totalPages}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PhotoDiary;