const StatsCard = ({ title, value, colorClass, onEdit }) => (
  <div className="bg-gray-900 p-6 rounded-2xl relative">
    <div className="flex justify-between items-center">
      <p className="text-gray-400">{title}</p>
      {onEdit && (
        <button onClick={onEdit} className="text-blue-400 text-xs hover:underline cursor-pointer">
          Edit
        </button>
      )}
    </div>
    <h2 className={`text-2xl font-bold mt-2 ${colorClass}`}>
      {value}
    </h2>
  </div>
);

export default StatsCard;