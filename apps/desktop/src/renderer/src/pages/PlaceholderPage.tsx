import type { ReactNode } from 'react';

/** Page heading from the mock plus an empty panel naming the plan step that fills it. */
export function PlaceholderPage(props: {
  title: string;
  description: string;
  empty: ReactNode;
  plan: string;
}) {
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{props.title}</h1>
          <p>{props.description}</p>
        </div>
      </div>
      <section className="panel">
        <div className="empty">
          <p>{props.empty}</p>
          <span className="meta">{props.plan}</span>
        </div>
      </section>
    </>
  );
}
