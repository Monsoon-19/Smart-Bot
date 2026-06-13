import { formatFileSize } from '../../utils/helpers';

const ImagePreview = ({ file, url, onRemove }) => {
  const src = url || (file ? URL.createObjectURL(file) : '');

  return (
    <div className="relative group inline-block">
      <img src={src} alt="Preview" className="w-20 h-20 object-cover rounded-xl border-2 border-dark-200 dark:border-dark-700" />
      {onRemove && (
        <button
          onClick={onRemove}
          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >×</button>
      )}
      {file && <span className="text-[10px] text-dark-400 block mt-1 text-center">{formatFileSize(file.size)}</span>}
    </div>
  );
};

export default ImagePreview;
