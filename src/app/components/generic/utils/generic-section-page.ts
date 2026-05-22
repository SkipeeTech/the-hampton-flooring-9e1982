/** Page scope for a generic section (template runtime). */
export type GenericSectionPageScope = {
  pageId?: string;
  pageIds?: string[];
};

export function getGenericSectionPageIds(
  section: GenericSectionPageScope
): string[] | null {
  if (Array.isArray(section.pageIds) && section.pageIds.length > 0) {
    const ids = section.pageIds.map((id) => id.trim()).filter(Boolean);
    return ids.length > 0 ? ids : null;
  }
  const single = section.pageId?.trim();
  return single ? [single] : null;
}

export function genericSectionMatchesPage(
  section: GenericSectionPageScope,
  currentPageId: string
): boolean {
  const ids = getGenericSectionPageIds(section);
  if (!ids) return true;
  return ids.includes(currentPageId);
}

export function genericSectionHasPageAssignment(
  section: GenericSectionPageScope
): boolean {
  return getGenericSectionPageIds(section) !== null;
}
