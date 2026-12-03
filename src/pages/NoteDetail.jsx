import { Link, useParams } from 'react-router-dom';
import { useMemo } from 'react';
import { getContentBySlug } from '../lib/content';
import MarginProse from '../components/MarginProse';

export default function NoteDetail() {
  const params = useParams();
  const id = params['*'] || params.id;
  const content = useMemo(() => getContentBySlug(id), [id]);
  const parent = useMemo(
    () => (content?.parent ? getContentBySlug(content.parent) : null),
    [content]
  );

  if (!content) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-500">Not found.</p>
        <Link to="/notes" className="mt-4 inline-block text-sm text-gray-400 hover:text-gray-900">
          &larr; Back
        </Link>
      </div>
    );
  }

  const backHref = parent ? `/notes/${parent.slug}` : '/notes';
  const backLabel = parent ? `back to ${parent.title}` : 'back to log';

  return (
    <div className="py-8">
      <Link to={backHref} className="text-xs text-gray-400 hover:text-gray-700 transition-colors">
        &larr; {backLabel}
      </Link>

      <div className="mt-6 mb-8 space-y-3">
        <h1 className="font-serif text-2xl font-semibold text-gray-900 leading-tight">
          {content.title}
        </h1>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          {content.date && (
            <time>
              {new Date(content.date).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </time>
          )}
          {parent && <span className="text-gray-400">belongs to {parent.title}</span>}
        </div>
      </div>

      <article className="prose log-prose">
        <MarginProse body={content.body} />
      </article>
    </div>
  );
}
