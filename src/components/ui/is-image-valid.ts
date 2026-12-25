export const isImageValid = (file: File): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject();
      return;
    }

    const reader = new FileReader();

    reader.onload = (e: ProgressEvent<FileReader>) => {
      const img = document.createElement('img');

      img.onload = () => {
        img.remove();
        resolve();
      };

      img.onerror = () => {
        img.remove();
        reject();
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject();
    };

    reader.readAsDataURL(file);
  });
};
