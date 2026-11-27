import Link from "next/link";

type Crumb = { label: string; href?: string };

const AdminBreadcrumb = ({ items }: { items: Crumb[] }) => (
  <nav aria-label="Breadcrumb" className="flex items-center text-sm p-4 bg-white">
    {items.map((item, i) => {
      const isLast = i === items.length - 1;
      return (
        <div key={item.label} className="flex items-center gap-1">
          {item.href && !isLast ? (
            <Link href={item.href} className="text-gray-400 transition-colors hover:text-blue-600">
              {item.label}
            </Link>
          ) : (
            <span className={"font-regular text-blue-600"}>
              {item.label}
            </span>
          )}
          {!isLast && <span className="text-gray-400 mx-1" > /</span>}
        </div>
      );
    })}
  </nav>
);

export default AdminBreadcrumb;