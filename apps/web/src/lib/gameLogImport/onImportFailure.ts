/**
 * PH-62 will attach alerting here. For now we only log a structured hook point.
 */
export const onImportFailure = (props: { message: string }): void => {
  console.error(`[import failure hook] ${props.message}`);
};