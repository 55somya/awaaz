const categoryWeight = { wifi: 3, hostel: 3, classroom: 2, mess: 2, other: 1 };
const OVERDUE_DAYS = 3;

const addPriority = (complaint) => {
  const c = complaint.toObject ? complaint.toObject() : complaint;
  const isOpen = c.status !== 'resolved';

  const daysPending = isOpen
    ? Math.floor((Date.now() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const upvoteCount = c.upvotes ? c.upvotes.length : 0;
  const weight = categoryWeight[c.category] || 1;

  const priorityScore = isOpen ? upvoteCount * 2 + daysPending * 3 + weight * 2 : 0;
  const isOverdue = isOpen && daysPending >= OVERDUE_DAYS;

  return { ...c, upvoteCount, daysPending, priorityScore, isOverdue };
};

module.exports = { addPriority };