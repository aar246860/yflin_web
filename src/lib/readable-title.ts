/** Shows the quotation marks of a title that was recorded in TeX notation. */
export const readableTitle = (title: string) => title.replaceAll("``", "\u201c").replaceAll("''", "\u201d");
