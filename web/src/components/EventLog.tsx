import { useEffect, useRef } from "react";
import "./EventLog.css";

interface EventLogProps {
  events: string[];
}

export function EventLog({ events }: EventLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events.length]);

  return (
    <div className="event-log">
      <div className="event-log__header">Event Log</div>
      <div className="event-log__list">
        {events.map((event, i) => (
          <div
            key={i}
            className={`event-log__item ${event.startsWith("──") ? "event-log__item--separator" : ""} ${event.startsWith("✘") ? "event-log__item--kill" : ""}`}
          >
            {event}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
