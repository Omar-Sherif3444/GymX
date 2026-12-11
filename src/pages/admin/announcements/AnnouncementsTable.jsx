import { Link } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";

const headers = ["Title", "Audience", "Author", "Publish date", "Expiry", "Status", "Actions"];

const DeleteButton = ({ announcement, onDelete }) => (
  <button
    type="button"
    onClick={() => onDelete(announcement)}
    aria-label={`Delete ${announcement.title}`}
    title="Delete"
    className="text-base text-(--gym-subtext) hover:text-red-500"
  >
    <FiTrash2 />
  </button>
);

const AnnouncementsTable = ({ announcements, emptyText, onDelete }) => {
  if (announcements.length === 0) {
    return (
      <div className="rounded-md border border-(--gym-line) bg-(--gym-card) p-12 text-center text-(--gym-subtext)">
        {emptyText}
      </div>
    );
  }

  return (
    <>
    <div className="flex flex-col gap-3 md:hidden">
      {announcements.map((a) => (
        <div key={a.id} className="rounded-md border border-(--gym-line) bg-(--gym-card) p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <Link to={`${a.id}/edit`} className="font-semibold hover:text-[#FF542E]">
              {a.title}
            </Link>
            <span className="shrink-0 text-xs">{a.status}</span>
          </div>
          <div className="mt-1 text-xs text-(--gym-subtext)">
            {a.audience} · {a.author}
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-(--gym-line) pt-3 text-xs text-(--gym-subtext)">
            <span>Published: {a.publishDate}</span>
            <span>Expires: {a.expiry}</span>
            <DeleteButton announcement={a} onDelete={onDelete} />
          </div>
        </div>
      ))}
    </div>
    <div className="hidden overflow-x-auto rounded-md border border-(--gym-line) bg-(--gym-card) md:block">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-(--gym-label)">
          <tr className="border-b border-(--gym-line)">
            {headers.map((h) => (
              <th key={h} className="p-4">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {announcements.map((a) => (
            <tr key={a.id} className="border-b border-(--gym-line) hover:bg-(--gym-surface)">
              <td className="p-4 font-semibold">
                <Link to={`${a.id}/edit`} className="hover:text-[#FF542E]">
                  {a.title}
                </Link>
              </td>
              <td className="p-4">{a.audience}</td>
              <td className="p-4 text-(--gym-subtext)">{a.author}</td>
              <td className="p-4 text-(--gym-subtext)">{a.publishDate}</td>
              <td className="p-4 text-(--gym-subtext)">{a.expiry}</td>
              <td className="p-4">{a.status}</td>
              <td className="p-4">
                <DeleteButton announcement={a} onDelete={onDelete} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
};

export default AnnouncementsTable;
