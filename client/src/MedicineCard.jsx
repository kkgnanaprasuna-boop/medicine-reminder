import { Link } from 'react-router-dom';

export default function MedicineCard({ med, label, onToggle, onDelete }) {
  return (
    <li className={`card ${label.replace(' ', '-').toLowerCase()}`}>
      <time>{med.time}</time>
      <div>
        <h3>{med.medicineName}</h3>
        <p>{med.dosage}{med.notes && `, ${med.notes}`}</p>
        <p>{med.date.slice(0, 10)} <strong>{label}</strong></p>
        <button onClick={() => onToggle(med)}>{med.status === 'Taken' ? 'Undo' : 'Mark as taken'}</button>
        <Link to={`/edit/${med._id}`}>Edit</Link>
        <button className="plain" onClick={() => onDelete(med)}>Delete</button>
      </div>
    </li>
  );
}
