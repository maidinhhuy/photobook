import React from 'react';
import { Plus, ImageIcon } from 'lucide-react';
import { Photo } from '../App';
import './PhotoGrid.css';

interface PhotoGridProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
  onUploadClick: () => void;
}

const PhotoGrid: React.FC<PhotoGridProps> = ({ photos, onPhotoClick, onUploadClick }) => {
  if (photos.length === 0) {
    return (
      <div className="photo-grid-container">
        <div className="empty-state">
          <div className="empty-icon">
            <ImageIcon size={64} />
          </div>
          <h2>Chưa có ảnh nào</h2>
          <p>Hãy thêm những khoảnh khắc đẹp đầu tiên của bạn!</p>
          <button 
            className="btn btn-primary"
            onClick={onUploadClick}
          >
            <Plus size={20} />
            Thêm ảnh đầu tiên
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="photo-grid-container">
      <div className="photo-grid">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="photo-item fade-in"
            onClick={() => onPhotoClick(photo)}
          >
            <div className="photo-wrapper">
              <img 
                src={photo.url} 
                alt={photo.title}
                loading="lazy"
              />
              <div className="photo-overlay">
                <div className="photo-info">
                  <h3>{photo.title}</h3>
                  {photo.description && (
                    <p>{photo.description}</p>
                  )}
                  <span className="photo-date">
                    {new Date(photo.uploadDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PhotoGrid;