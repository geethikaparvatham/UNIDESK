// Client-side image compression for JPG/JPEG/PNG uploads so LocalStorage stays fast & safe
export function processProofImage(file, maxDimension = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowed.includes(file.type)) {
      reject(new Error('Only JPG, JPEG, and PNG images are supported for resolution proof.'));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Image is too large (max 10 MB before optimization).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            const ratio = Math.min(maxDimension / width, maxDimension / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const outputType = file.type === 'image/png' && file.size < 350 * 1024 ? 'image/png' : 'image/jpeg';
          const dataUrl = canvas.toDataURL(outputType, quality);
          const approxBytes = Math.round((dataUrl.length * 3) / 4);
          resolve({
            name: file.name,
            type: outputType,
            size: approxBytes,
            originalSize: file.size,
            dataUrl,
          });
        } catch {
          resolve({
            name: file.name,
            type: file.type,
            size: file.size,
            originalSize: file.size,
            dataUrl: String(reader.result),
          });
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
