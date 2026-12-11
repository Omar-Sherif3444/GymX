import { FiEdit2, FiPower, FiTrash2 } from "react-icons/fi";

const StaffRow = ({ member, toggling, onEdit, onToggle, onDelete }) => {
  const isActive = member.status === "Active";

  return (
    <tr className="border-b border-(--gym-line) hover:bg-(--gym-surface)">
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF542E] font-bold text-white">
            {member.photo ? (
              <img src={member.photo} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              member.name.charAt(0)
            )}
          </div>
          <span className="font-semibold">{member.name}</span>
        </div>
      </td>
      <td className="p-4">{member.role}</td>
      <td className="p-4 text-(--gym-subtext)">
        <div>{member.phone}</div>
        <div className="text-xs">{member.email}</div>
      </td>
      <td className="p-4 text-(--gym-subtext)">{member.permissions}</td>
      <td className="p-4">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isActive ? "bg-green-500/15 text-green-500" : "bg-gray-500/15 text-gray-400"
          }`}
        >
          {member.status}
        </span>
      </td>
      <td className="p-4 text-(--gym-subtext)">{member.lastActive}</td>
      <td className="p-4">
        <div className="flex gap-3 text-(--gym-subtext)">
          <button type="button" onClick={() => onEdit(member)} aria-label={`Edit ${member.name}`} title="Edit" className="hover:text-[#FF542E]">
            <FiEdit2 />
          </button>
          <button
            type="button"
            onClick={() => onToggle(member)}
            disabled={toggling}
            aria-label={`${isActive ? "Deactivate" : "Activate"} ${member.name}`}
            title={isActive ? "Deactivate" : "Activate"}
            className={`disabled:opacity-40 ${isActive ? "hover:text-amber-500" : "hover:text-green-500"}`}
          >
            <FiPower />
          </button>
          <button type="button" onClick={() => onDelete(member)} aria-label={`Delete ${member.name}`} title="Delete" className="hover:text-red-500">
            <FiTrash2 />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default StaffRow;
