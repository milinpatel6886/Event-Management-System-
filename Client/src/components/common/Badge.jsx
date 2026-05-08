const variants = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  blue: 'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
  gray: 'bg-gray-100 text-gray-800',
  orange: 'bg-orange-100 text-orange-800',
};

export default function Badge({ label, variant = 'gray' }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant] || variants.gray}`}>
      {label}
    </span>
  );
}

export const statusBadge = (status) => {
  const map = {
    'New': 'blue', 'Contacted': 'yellow', 'Proposal Sent': 'purple',
    'Won': 'green', 'Lost': 'red',
    'Pending': 'yellow', 'In Progress': 'blue', 'Completed': 'green',
    'Paid': 'green', 'Overdue': 'red', 'Cancelled': 'red',
    'Planning': 'blue', 'active': 'green', 'suspended': 'red', 'trial': 'yellow',
    'Low': 'green', 'Medium': 'yellow', 'High': 'red',
  };
  return <Badge label={status} variant={map[status] || 'gray'} />;
};
