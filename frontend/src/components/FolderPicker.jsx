export default function FolderPicker({
  folders = ["All Photos"],
  selectedFolder,
  onChange,
}) {
  return (
    <div className="folder-picker">
      <label htmlFor="folder-select" className="small-text">
        FOLDER
      </label>
      <select
        id="folder-select"
        value={selectedFolder}
        onChange={(e) => onChange(e.target.value)}
      >
        {folders.map((folder) => (
          <option key={folder} value={folder}>
            {folder}
          </option>
        ))}
      </select>
    </div>
  );
}
