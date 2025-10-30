import React from 'react';
import { Camera, Upload, Heart } from 'lucide-react';
import './Header.css';

interface HeaderProps {
  photoCount: number;
  onUploadClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ photoCount, onUploadClick }) => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">
              <Camera size={32} />
              <h1>Kha Photobook</h1>
            </div>
            <p className="tagline">Lưu giữ những khoảnh khắc đẹp</p>
          </div>
          
          <div className="header-stats">
            <div className="stat">
              <Heart size={20} />
              <span>{photoCount} ảnh</span>
            </div>
          </div>
          
          <button 
            className="btn btn-primary upload-btn"
            onClick={onUploadClick}
          >
            <Upload size={20} />
            Thêm ảnh
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;