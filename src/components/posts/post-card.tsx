import Image from "next/image";
import Link from "next/link";
import readingTime from "reading-time";
import type { Post } from "~/types";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatIsoDate(date: string) {
  const [, monthName, day, year] = date.match(/^(\w+)\s+(\d{1,2}),\s+(\d{4})$/) ?? [];
  const month = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].indexOf(monthName) + 1;

  return `${year}-${String(month).padStart(2, "0")}-${day?.padStart(2, "0")}`;
}

/**
 * Simple post card: rounded cover, "date, N min read", bold title. On hover the
 * card scales up slightly and a dark ring appears around the cover (the image
 * itself stays still).
 */
export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className='group block min-w-0 rounded-md transition-transform duration-300 ease-out hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-secondary motion-reduce:transition-none motion-reduce:hover:scale-100'
    >
      <div className='relative aspect-[3/2] rounded-md bg-lightest-gray outline outline-2 outline-offset-4 outline-transparent transition-[outline-color] duration-300 group-hover:outline-[var(--lighter-gray)]'>
        <Image
          src={post.image || "/blog/pnpm.avif"}
          alt=''
          fill
          sizes='(min-width: 1024px) 19rem, (min-width: 640px) 50vw, 100vw'
          className='rounded-md object-cover'
        />
      </div>

      <p className='mt-2 text-sm text-gray'>
        <time dateTime={new Date(post.date).toISOString()}>{formatDate(post.date)}</time>,{" "}
        {readingTime(post.body ?? "").text}
      </p>

      <h3 className='mt-1 text-[1.05rem] font-semibold leading-snug tracking-[-0.01em] text-lighter-gray underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] duration-300 group-hover:decoration-[var(--lemonAccent)]'>
        {post.title}
      </h3>
    </Link>
  );
}

/** Responsive grid of post cards: 1 column on phones, 2 on tablets, 3 on desktop. */
export function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <div className='grid max-w-[60rem] grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3'>
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}

/** Homepage version: a concise index that gives more room to the writing itself. */
export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className='max-w-4xl'>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className='group grid gap-3 py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-10 sm:py-7'
          >
            <div>
              <h3 className='text-xl font-semibold tracking-[-0.025em] text-lighter-gray transition-colors group-hover:text-secondary sm:text-2xl'>
                {post.title}
              </h3>
              <p className='mt-2 max-w-3xl text-base leading-7 text-gray sm:text-lg'>{post.description}</p>
            </div>
            <time className='text-sm text-gray sm:pt-1' dateTime={new Date(post.date).toISOString()}>
              {formatIsoDate(post.date)}
            </time>
          </Link>
        </li>
      ))}
    </ul>
  );
}
