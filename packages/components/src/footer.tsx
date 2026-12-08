import { Children, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface FooterProps extends HTMLAttributes<HTMLElement> {
  /** Figma "Background Color". On `dark`, use `Link variant="on-color"` and on-colour buttons. */
  tone?: "default" | "dark";
  /** `FooterNav`, then `FooterLegal`. */
  children: ReactNode;
}

/** Native and server-safe. Renders `footer`, the contentinfo landmark when it is not inside a sectioning element. */
export function Footer({ tone = "default", className, children, ...props }: FooterProps) {
  return (
    <footer {...props} className={cx("msh-footer", className)} data-tone={tone}>
      <div className="msh-footer__content">{children}</div>
    </footer>
  );
}

export interface FooterNavProps {
  /** Names the navigation landmark, for example "Site links". */
  label: string;
  /** `FooterGroup` elements. */
  children: ReactNode;
  className?: string;
}

export function FooterNav({ label, children, className }: FooterNavProps) {
  return (
    <nav aria-label={label} className={cx("msh-footer__nav", className)}>
      {children}
    </nav>
  );
}

export interface FooterGroupProps {
  title: string;
  /** Links, or icon buttons with `layout="inline"`. Each child becomes a list item. */
  children: ReactNode;
  /** `inline` lays children out in a wrapping row, for the Figma social media and accessibility tools groups. */
  layout?: "stack" | "inline";
  /** Heading level of the title. Pick the one that fits the page outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

export function FooterGroup({
  title,
  children,
  layout = "stack",
  headingLevel = 2,
  className,
}: FooterGroupProps) {
  const Heading = `h${headingLevel}` as ElementType;
  return (
    <section className={cx("msh-footer__group", className)} data-layout={layout}>
      <Heading className="msh-footer__title">{title}</Heading>
      <ul className="msh-footer__list">
        {Children.toArray(children).map((child, i) => (
          <li key={i}>{child}</li>
        ))}
      </ul>
    </section>
  );
}

export interface FooterLegalProps {
  /** For example the copyright line, in the page language. */
  caption: ReactNode;
  /** Links in the first row, such as privacy and terms. Each child becomes a list item. */
  links?: ReactNode;
  /** Links beside the caption, such as the sitemap. */
  extraLinks?: ReactNode;
  /** Logos at the end. Each needs its own text alternative. The library ships none. */
  logos?: ReactNode;
  className?: string;
}

const list = (items: ReactNode, className: string) =>
  items ? (
    <ul className={className}>
      {Children.toArray(items).map((child, i) => (
        <li key={i}>{child}</li>
      ))}
    </ul>
  ) : null;

export function FooterLegal({ caption, links, extraLinks, logos, className }: FooterLegalProps) {
  return (
    <div className={cx("msh-footer__legal", className)}>
      <div className="msh-footer__legal-main">
        {list(links, "msh-footer__legal-links")}
        <div className="msh-footer__legal-info">
          <p className="msh-footer__caption">{caption}</p>
          {list(extraLinks, "msh-footer__legal-links")}
        </div>
      </div>
      {logos && <div className="msh-footer__logos">{logos}</div>}
    </div>
  );
}
