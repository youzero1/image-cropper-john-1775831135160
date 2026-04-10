'use client';

import { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import styles from './ImageCropperPage.module.css';
import { Area, Point } from 'react-easy-crop';

function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        const fileUrl = URL.createObjectURL(blob);
        resolve(fileUrl);
      }, 'image/png');
    });
    image.addEventListener('error', (e) => reject(e));
    image.src = imageSrc;
  });
}

const ASPECT_RATIOS = [
  { label: 'Free', value: 0 },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:2', value: 3 / 2 },
  { label: '2:3', value: 2 / 3 },
];

export default function ImageCropperPage() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      loadFile(file);
    }
  };

  const loadFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setCroppedImage(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      loadFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleCrop = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const croppedUrl = await getCroppedImg(imageSrc, croppedAreaPixels);
      setCroppedImage(croppedUrl);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!croppedImage) return;
    const a = document.createElement('a');
    a.href = croppedImage;
    a.download = 'cropped-image.png';
    a.click();
  };

  const handleReset = () => {
    setImageSrc(null);
    setCroppedImage(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerIcon}>✂️</div>
        <h1 className={styles.title}>Image Cropper</h1>
        <p className={styles.subtitle}>Upload, crop, and download your images</p>
      </header>

      <main className={styles.main}>
        {!imageSrc ? (
          <div
            className={`${styles.uploadZone} ${isDragging ? styles.dragging : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
          >
            <div className={styles.uploadIcon}>🖼️</div>
            <p className={styles.uploadText}>Drag & drop an image here</p>
            <p className={styles.uploadSubText}>or click to browse</p>
            <p className={styles.uploadFormats}>Supports PNG, JPG, WEBP, GIF</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className={styles.hiddenInput}
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className={styles.editorLayout}>
            <div className={styles.cropSection}>
              <div className={styles.cropperWrapper}>
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={aspectRatio === 0 ? undefined : aspectRatio}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>

              <div className={styles.controls}>
                <div className={styles.controlGroup}>
                  <label className={styles.controlLabel}>
                    Zoom
                    <span className={styles.controlValue}>{zoom.toFixed(1)}x</span>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setZoom(Number(e.target.value))
                    }
                    className={styles.slider}
                  />
                </div>

                <div className={styles.controlGroup}>
                  <label className={styles.controlLabel}>
                    Rotation
                    <span className={styles.controlValue}>{rotation}°</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={rotation}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setRotation(Number(e.target.value))
                    }
                    className={styles.slider}
                  />
                </div>

                <div className={styles.controlGroup}>
                  <label className={styles.controlLabel}>Aspect Ratio</label>
                  <div className={styles.aspectRatioButtons}>
                    {ASPECT_RATIOS.map((ar) => (
                      <button
                        key={ar.label}
                        className={`${styles.aspectBtn} ${
                          aspectRatio === ar.value ? styles.aspectBtnActive : ''
                        }`}
                        onClick={() => setAspectRatio(ar.value)}
                      >
                        {ar.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.actionButtons}>
                <button className={styles.btnSecondary} onClick={handleReset}>
                  🔄 New Image
                </button>
                <button
                  className={styles.btnPrimary}
                  onClick={handleCrop}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : '✂️ Crop Image'}
                </button>
              </div>
            </div>

            {croppedImage && (
              <div className={styles.resultSection}>
                <h2 className={styles.resultTitle}>Cropped Result</h2>
                <div className={styles.resultImageWrapper}>
                  <img
                    src={croppedImage}
                    alt="Cropped"
                    className={styles.resultImage}
                  />
                </div>
                <button className={styles.btnDownload} onClick={handleDownload}>
                  ⬇️ Download PNG
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
