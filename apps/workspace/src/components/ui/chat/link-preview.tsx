import React from 'react';

interface LinkPreviewProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * External links deliberately do not trigger server-side metadata fetching.
 * The former preview proxy accepted arbitrary destinations and created an
 * unauthenticated SSRF boundary unrelated to Cyrenza's CRE workflows.
 */
export const LinkPreview: React.FC<LinkPreviewProps> = ({
  href,
  children,
  className,
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
  >
    {children}
  </a>
);

LinkPreview.displayName = 'LinkPreview';

export default LinkPreview;
