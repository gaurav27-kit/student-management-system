import { STATUS_STYLES } from '../constants/studentOptions';

function StatusBadge({ status }) {
  const styles = STATUS_STYLES[status] || STATUS_STYLES.Inactive;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
      {status}
    </span>
  );
}

export default StatusBadge;
