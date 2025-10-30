import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Photo } from '../App';
import './PhotoModal.css';

interface PhotoModalProps {
  photo: Photo;
  onClose: () => void;
}

const PhotoModal: React.FC<PhotoModalProps> = ({
  photo,
  onClose
}) => {
  const [isZoomed, setIsZoomed] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === ' ') {
      e.preventDefault();
      setIsZoomed(!isZoomed);
    }
  };

  const handleImageClick = () => {
    setIsZoomed(!isZoomed);
  };

  return (
    <div 
      className="photo-modal-overlay"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="photo-modal">
        {/* Close button */}
        <button 
          className="close-btn"
          onClick={onClose}
          title="Đóng"
        >
          <X size={20} />
        </button>

        {/* Image Container */}
        <div className="image-container">
          <img 
            src={photo.url} 
            alt={photo.title}
            className={`modal-image ${isZoomed ? 'zoomed' : ''}`}
            onClick={handleImageClick}
          />
        </div>
      </div>
    </div>
  );
};

export default PhotoModal;