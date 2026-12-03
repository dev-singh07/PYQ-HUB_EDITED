// src/components/SubjectCard.jsx
import { Link } from 'react-router-dom';

const SubjectCard = ({ subject, resourceCount }) => {
  const count = typeof subject.resourceCount === 'number' ? subject.resourceCount : resourceCount;

  return (
    <Link
      to={`/subject/${subject._id}`}
      className="card group flex flex-col justify-between p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#18181B] hover:shadow-md active:translate-y-0"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-lg bg-[#18181B] px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#FACC15]">
            {subject.code}
          </span>
          <span className="text-[11px] font-semibold text-stone-500">
            Sem {subject.semester}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-[#111113] group-hover:text-[#09090B]">
          {subject.name}
        </h3>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#F5F3EE] pt-3 text-xs font-medium text-stone-600">
        <span>
          {typeof count === 'number'
            ? `${count} ${count === 1 ? 'resource' : 'resources'}`
            : 'View resources'}
        </span>
        <svg
          className="h-4 w-4 text-stone-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#EAB308]"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </Link>
  );
};

export default SubjectCard;
