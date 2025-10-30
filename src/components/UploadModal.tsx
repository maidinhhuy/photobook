import React, { useState, useRef } from 'react';
import { X, Upload, Image, AlertCircle } from 'lucide-react';
import { Photo } from '../App';
import './UploadModal.css';

interface UploadModalProps {
  onClose: () => void;
  onUpload: (photo: Omit<Photo, 'id' | 'uploadDate'>) => void;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!file.type.startsWith('image/')) {
      return 'Chỉ chấp nhận file ảnh (JPG, PNG, GIF, WebP)';
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return 'Kích thước file không được vượt quá 10MB';
    }
    
    return null;
  };

  const handleFileSelect = (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSelectedFile(file);
    
    // Generate preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
    
    // Auto-generate title from filename
    const filename = file.name.split('.')[0];
    setTitle(filename);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFile || !title.trim()) {
      setError('Vui lòng chọn ảnh và nhập tiêu đề');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // In a real app, you would upload to a server
      // For now, we'll use FileReader to convert to base64
      const reader = new FileReader();
      reader.onload = () => {
        const photoData: Omit<Photo, 'id' | 'uploadDate'> = {
          url: reader.result as string,
          title: title.trim(),
          description: description.trim() || undefined,
          size: selectedFile.size,
          type: selectedFile.type,
        };
        
        onUpload(photoData);
        setUploading(false);
      };
      reader.readAsDataURL(selectedFile);
    } catch (err) {
      setError('Có lỗi xảy ra khi upload ảnh');
      setUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setTitle('');
    setDescription('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="upload-modal-overlay">
      <div className="upload-modal">
        <div className="modal-header">
          <h2>Thêm ảnh mới</h2>
          <button 
            className="btn btn-secondary modal-btn"
            onClick={onClose}
            disabled={uploading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          {/* File Upload Area */}
          <div 
            className={`upload-area ${dragActive ? 'drag-active' : ''} ${selectedFile ? 'has-file' : ''}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
              disabled={uploading}
            />
            
            {preview ? (
              <div className="preview-container">
                <img src={preview} alt="Preview" className="preview-image" />
                <div className="preview-overlay">
                  <button 
                    type="button"
                    className="btn btn-secondary change-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReset();
                    }}
                    disabled={uploading}
                  >
                    Đổi ảnh
                  </button>
                </div>
              </div>
            ) : (
              <div className="upload-placeholder">
                <Upload size={48} />
                <h3>Kéo thả ảnh vào đây</h3>
                <p>hoặc click để chọn file</p>
                <span className="upload-hint">Hỗ trợ JPG, PNG, GIF, WebP (tối đa 10MB)</span>
              </div>
            )}
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Form Fields */}
          {selectedFile && (
            <div className="form-fields">
              <div className="form-group">
                <label htmlFor="title">Tiêu đề *</label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nhập tiêu đề cho ảnh"
                  required
                  disabled={uploading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Mô tả</label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Thêm mô tả cho ảnh (tùy chọn)"
                  rows={3}
                  disabled={uploading}
                />
              </div>

              <div className="file-info">
                <Image size={16} />
                <span>{selectedFile.name}</span>
                <span className="file-size">
                  ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="modal-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={onClose}
              disabled={uploading}
            >
              Hủy
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!selectedFile || !title.trim() || uploading}
            >
              {uploading ? (
                <>
                  <div className="spinner" style={{ width: 16, height: 16 }}></div>
                  Đang upload...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  Thêm ảnh
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;