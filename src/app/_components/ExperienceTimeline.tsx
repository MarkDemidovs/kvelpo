import type { ReactNode } from "react";
import { formatExperienceRange, type Experience } from "~/lib/experience";

/** Work history as plain rows. Shared by the public profile and settings, so no client-only hooks here. */
export default function ExperienceTimeline({ items, renderActions }: {
  items: Experience[];
  /** Extra controls next to each entry (edit and delete in settings). */
  renderActions?: (item: Experience) => ReactNode;
}) {
  return (
    <ol>
      {items.map((item) => (
        <li key={item.id} className="row !py-[18px]">
          <div className="flex flex-wrap items-start justify-between gap-x-6">
            <p className="text-[19px] font-[650] leading-[1.4] [overflow-wrap:anywhere]">{item.title}, {item.organization}</p>
            {renderActions ? <span className="flex gap-4">{renderActions(item)}</span> : null}
          </div>
          <p className="mt-[3px] text-fg-secondary">{item.location ? `${item.location}, ` : ""}{formatExperienceRange(item.startDate, item.endDate)}</p>
          {item.description ? <p className="mt-2 whitespace-pre-line text-[17px] text-fg-secondary [overflow-wrap:anywhere]">{item.description}</p> : null}
        </li>
      ))}
    </ol>
  );
}
