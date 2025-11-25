import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import mockupImage from '../assets/17PM-M_Tough-removebg-preview.png';
import './CaseCustomizer.css';

function CaseCustomizer({ selectedModel, onBack }) {
  const [activeTab, setActiveTab] = useState('photo');
  const [uploadedImages, setUploadedImages] = useState([]);
  const [textContent, setTextContent] = useState('');
  const [textColor, setTextColor] = useState('#000000');
  const [textFont, setTextFont] = useState('Arial');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [designNotes, setDesignNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#111111');
  const [selectedPattern, setSelectedPattern] = useState(null);
  const [photoSubMenu, setPhotoSubMenu] = useState(null); // 'photo', 'color', 'pattern'
  const fileInputRef = useRef(null);
  const [photoTransform, setPhotoTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragOriginRef = useRef({ x: 0, y: 0 });
  const resizeStartRef = useRef({ scale: 1, distance: 0 });
  const [isDropActive, setIsDropActive] = useState(false);

  const fonts = ['Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana', 'Georgia', 'Comic Sans MS', 'Impact'];
  const colors = ['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080'];
  const patterns = ['dots', 'stripes', 'grid', 'waves'];

  const processFiles = useCallback((files) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    const file = fileList[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      const image = {
        file,
        preview: reader.result,
        id: Date.now() + Math.random(),
      };
      setUploadedImages([image]);
      setPhotoTransform({ x: 0, y: 0, scale: 1 });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleImageUpload = (e) => {
    processFiles(e.target.files);
  };

  const removeImage = () => {
    setUploadedImages([]);
    setPhotoTransform({ x: 0, y: 0, scale: 1 });
  };

  const handleImageDragStart = (event) => {
    if (uploadedImages.length === 0) return;
    event.preventDefault();
    const pointer = event.touches ? event.touches[0] : event;
    dragStartRef.current = { x: pointer.clientX, y: pointer.clientY };
    dragOriginRef.current = photoTransform;
    setIsDraggingImage(true);
  };

  const recenterImage = () => setPhotoTransform({ x: 0, y: 0, scale: 1 });

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDropActive(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsDropActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDropActive(false);
    const { files } = event.dataTransfer || {};
    if (files && files.length > 0) {
      processFiles(files);
    }
  };

  const handlePointerMove = useCallback(
    (event) => {
      if (isDraggingImage) {
        const pointer = event.touches ? event.touches[0] : event;
        const deltaX = pointer.clientX - dragStartRef.current.x;
        const deltaY = pointer.clientY - dragStartRef.current.y;
        setPhotoTransform(prev => ({
          ...prev,
          x: dragOriginRef.current.x + deltaX,
          y: dragOriginRef.current.y + deltaY,
        }));
        if (event.type === 'touchmove') {
          event.preventDefault();
        }
      } else if (isResizing && event.touches && event.touches.length === 2) {
        // Pinch to zoom for touch
        const touch1 = event.touches[0];
        const touch2 = event.touches[1];
        const distance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );
        if (resizeStartRef.current.distance > 0) {
          const scaleChange = distance / resizeStartRef.current.distance;
          setPhotoTransform(prev => ({
            ...prev,
            scale: Math.max(0.5, Math.min(3, resizeStartRef.current.scale * scaleChange)),
          }));
        }
        event.preventDefault();
      }
    },
    [isDraggingImage, isResizing]
  );

  const handleWheel = useCallback((e) => {
    if (uploadedImages.length === 0) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setPhotoTransform(prev => ({
      ...prev,
      scale: Math.max(0.5, Math.min(3, prev.scale + delta)),
    }));
  }, [uploadedImages.length]);

  useEffect(() => {
    if (!isDraggingImage && !isResizing) return;

    const stopDragging = () => {
      setIsDraggingImage(false);
      setIsResizing(false);
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 2) {
        setIsResizing(true);
        setIsDraggingImage(false);
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        resizeStartRef.current.distance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );
        resizeStartRef.current.scale = photoTransform.scale;
      }
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('mouseup', stopDragging);
    window.addEventListener('touchend', stopDragging);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('mouseup', stopDragging);
      window.removeEventListener('touchend', stopDragging);
    };
  }, [handlePointerMove, isDraggingImage, isResizing, photoTransform.scale]);

  useEffect(() => {
    const dropZone = document.querySelector('.case-drop-zone');
    if (dropZone && uploadedImages.length > 0) {
      dropZone.addEventListener('wheel', handleWheel, { passive: false });
      return () => {
        dropZone.removeEventListener('wheel', handleWheel);
      };
    }
  }, [handleWheel, uploadedImages.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      
      // Add images
      uploadedImages.forEach((img) => {
        formData.append('images', img.file);
      });

      // Add other data
      formData.append('customerName', customerName);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('iphoneModel', selectedModel.name);
      formData.append('textContent', textContent);
      formData.append('textColor', textColor);
      formData.append('textFont', textFont);
      formData.append('designNotes', designNotes);
      formData.append('caseColor', selectedColor);
      formData.append('pattern', selectedPattern || '');

      const response = await axios.post('/api/customizations', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data) {
        setSubmitSuccess(true);
        setTimeout(() => {
          setSubmitSuccess(false);
          onBack();
        }, 3000);
      }
    } catch (error) {
      console.error('Error submitting customization:', error);
      alert('Failed to submit customization. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="success-message">
        <div className="success-content">
          <div className="success-icon">✓</div>
          <h2>Request Submitted Successfully!</h2>
          <p>We'll review your customization request and get back to you soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customizer-container">
      {/* Top Navigation Bar */}
      <div className="top-nav-bar">
        <button 
          className={`nav-tab ${activeTab === 'menu' ? 'active' : ''}`}
          onClick={() => setActiveTab('menu')}
        >
          <span className="nav-icon">☰</span>
          <span className="nav-text">Menu</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'product' ? 'active' : ''}`}
          onClick={() => setActiveTab('product')}
        >
          <span className="nav-icon">▦</span>
          <span className="nav-text">Product</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'layout' ? 'active' : ''}`}
          onClick={() => setActiveTab('layout')}
        >
          <span className="nav-icon">⊞</span>
          <span className="nav-text">Layout</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'photo' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('photo');
            setPhotoSubMenu(null);
          }}
        >
          <span className="nav-icon">📷</span>
          <span className="nav-text">Photo</span>
        </button>
        <button 
          className={`nav-tab ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('text');
            setPhotoSubMenu(null);
          }}
        >
          <span className="nav-icon">T</span>
          <span className="nav-text">Text & Icons</span>
        </button>
      </div>

      <div className="customizer-main">
        {/* Preview Area with photographic mockup */}
        <div className="preview-center">
          <div
            className={`mockup-stage ${isDropActive ? 'drag-active' : ''}`}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* SVG definitions for masking - defines printable area excluding camera */}
            <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none', visibility: 'hidden' }}>
              <defs>
                <mask id="case-printable-mask" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox">
                  {/* White = visible (printable area), Black = transparent (camera cutout) */}
                  <rect width="1" height="1" fill="white" />
                  {/* Camera cutout - black rectangle makes this area transparent */}
                  <rect x="0.075" y="0.08" width="0.145" height="0.10" fill="black" rx="0.02" />
                </mask>
              </defs>
            </svg>

            {/* Base mockup image - shows case structure and edges */}
            <img 
              src={mockupImage} 
              alt="iPhone Case Mockup" 
              className="mockup-base-image"
            />
            
            {/* Color overlay for case */}
            {selectedColor && selectedColor !== '#111111' && (
              <div 
                className="case-color-overlay"
                style={{
                  backgroundColor: selectedColor,
                  opacity: 0.4,
                }}
              />
            )}
            
            {/* Uploaded image layer - masked to printable area only, behind case edges */}
            {uploadedImages.length > 0 && (
              <div 
                className={`case-image-layer ${isDraggingImage ? 'dragging' : ''}`}
                onMouseDown={handleImageDragStart}
                onTouchStart={handleImageDragStart}
              >
                <img
                  src={uploadedImages[0].preview}
                  alt="Case Design"
                  className="case-image-draggable"
                  style={{
                    transform: `translate(-50%, -50%) translate(${photoTransform.x}px, ${photoTransform.y}px) scale(${photoTransform.scale})`,
                  }}
                />
                <div className="drag-hint">Drag to reposition • Pinch/Scroll to resize</div>
                {/* Resize controls */}
                <div className="resize-controls">
                  <button
                    className="resize-btn resize-minus"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotoTransform(prev => ({ ...prev, scale: Math.max(0.5, prev.scale - 0.1) }));
                    }}
                  >
                    −
                  </button>
                  <button
                    className="resize-btn resize-plus"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotoTransform(prev => ({ ...prev, scale: Math.min(3, prev.scale + 0.1) }));
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            )}
            

            {/* Pattern overlay - masked to printable area */}
            {selectedPattern && (
              <div className={`pattern-overlay pattern-${selectedPattern}`}></div>
            )}

            {/* Text overlay */}
            {textContent && (
              <div
                className="case-text"
                style={{
                  color: textColor,
                  fontFamily: textFont,
                }}
              >
                {textContent}
              </div>
            )}
            
            {/* Camera area overlay - shows original camera from mockup, positioned above everything */}
            <div 
              className="camera-area-overlay"
              style={{
                backgroundImage: `url(${mockupImage})`,
                backgroundSize: `${100 / 0.15}% ${100 / 0.12}%`,
                backgroundPosition: `${-7.5 / 0.15}% ${-7.5 / 0.12}%`,
              }}
            ></div>
            

            {/* Drop zone - invisible overlay for drop functionality */}
            <div
              className="case-drop-zone"
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onClick={() => !uploadedImages.length && fileInputRef.current?.click()}
            >
              {uploadedImages.length === 0 && (
                <div className="case-drop-placeholder">
                  <p>Drop your photo here</p>
                  <span>or click to upload</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="customizer-sidebar">
          <div className="sidebar-header">
            <button onClick={onBack} className="back-btn">
              <span>←</span> Back
            </button>
            <button 
              onClick={handleSubmit}
              className="save-btn"
              disabled={isSubmitting || !customerName || !email}
            >
              <span>✓</span> Save
            </button>
          </div>

          {activeTab === 'photo' && (
            <div className="sidebar-content">
              {!photoSubMenu ? (
                <>
                  <h2 className="sidebar-title">Add photo</h2>
                  
                  <div className="option-item" onClick={() => {
                    fileInputRef.current?.click();
                  }}>
                    <span className="option-icon">📷</span>
                    <span className="option-text">Photo</span>
                    <span className="option-arrow">→</span>
                  </div>

                  <div className="option-item" onClick={() => setPhotoSubMenu('color')}>
                    <span className="option-icon">🎨</span>
                    <span className="option-text">Color fill</span>
                    <span className="option-arrow">→</span>
                  </div>

                  <div className="option-item" onClick={() => setPhotoSubMenu('pattern')}>
                    <span className="option-icon">◆</span>
                    <span className="option-text">Pattern</span>
                    <span className="option-arrow">→</span>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />

                  {uploadedImages.length > 0 && (
                    <div className="uploaded-preview">
                      <img src={uploadedImages[0].preview} alt="Preview" />
                      <button onClick={removeImage} className="remove-btn">Remove</button>
                      <div className="image-tools">
                        <span className="image-tools__hint">Drag to move • Use +/- to resize</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" onClick={recenterImage} className="image-tools__action">
                            Reset
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setPhotoTransform(prev => ({ ...prev, scale: Math.max(0.5, prev.scale - 0.1) }))} 
                            className="image-tools__action"
                          >
                            −
                          </button>
                          <button 
                            type="button" 
                            onClick={() => setPhotoTransform(prev => ({ ...prev, scale: Math.min(3, prev.scale + 0.1) }))} 
                            className="image-tools__action"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : photoSubMenu === 'color' ? (
                <>
                  <div className="submenu-header">
                    <button onClick={() => setPhotoSubMenu(null)} className="back-submenu">← Back</button>
                    <h2 className="sidebar-title">Select Color</h2>
                  </div>
                  <div className="color-grid">
                    {colors.map((color) => (
                      <div
                        key={color}
                        className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                        style={{ backgroundColor: color }}
                        onClick={() => {
                          setSelectedColor(color);
                          setSelectedPattern(null);
                          setPhotoSubMenu(null);
                        }}
                      ></div>
                    ))}
                  </div>
                  <div className="custom-color-picker" style={{ marginTop: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#666', fontWeight: '500' }}>
                      Custom Color
                    </label>
                    <input
                      type="color"
                      value={selectedColor}
                      onChange={(e) => {
                        setSelectedColor(e.target.value);
                        setSelectedPattern(null);
                      }}
                      style={{
                        width: '100%',
                        height: '40px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                </>
              ) : photoSubMenu === 'pattern' ? (
                <>
                  <div className="submenu-header">
                    <button onClick={() => setPhotoSubMenu(null)} className="back-submenu">← Back</button>
                    <h2 className="sidebar-title">Select Pattern</h2>
                  </div>
                  <div className="pattern-grid">
                    {patterns.map((pattern) => (
                      <div
                        key={pattern}
                        className={`pattern-option ${selectedPattern === pattern ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedPattern(pattern);
                          setUploadedImages([]);
                          setPhotoSubMenu(null);
                        }}
                      >
                        <div className={`pattern-preview pattern-${pattern}`}></div>
                        <span>{pattern}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          )}

          {activeTab === 'text' && (
            <div className="sidebar-content">
              <h2 className="sidebar-title">Add Text</h2>
              <input
                type="text"
                placeholder="Enter your text"
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="text-input"
              />
              
              <div className="text-controls">
                <div className="control-group">
                  <label>Text Color</label>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="color-input"
                  />
                </div>
                
                <div className="control-group">
                  <label>Font</label>
                  <select
                    value={textFont}
                    onChange={(e) => setTextFont(e.target.value)}
                    className="font-select"
                  >
                    {fonts.map(font => (
                      <option key={font} value={font}>{font}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Customer Information Form */}
          <div className="customer-form">
            <h3 className="form-title">Your Information</h3>
            <input
              type="text"
              placeholder="Your Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="form-input"
              required
            />
            <input
              type="email"
              placeholder="Email Address *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              required
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="form-input"
            />
            <textarea
              placeholder="Additional notes..."
              value={designNotes}
              onChange={(e) => setDesignNotes(e.target.value)}
              className="notes-textarea"
              rows="3"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CaseCustomizer;
