export default function FolderPicker({
  folders = [],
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
        <option value="all">All Photos</option>
        {folders.map((folder) => (
          <option key={folder.id} value={folder.id}>
            {folder.name}
          </option>
        ))}
      </select>
    </div>
  );
}
