import { copy } from '../copy/es-co.ts';

export interface IssueWords {
  titlePrefix: string;
  bodyPrefix: string;
}

export interface IssueUrlInput {
  repository: string;
  title: string;
  pageUrl: string;
  words?: IssueWords;
}

export const buildIssueUrl = ({
  repository,
  title,
  pageUrl,
  words = copy.format.issue,
}: IssueUrlInput): string => {
  const search = new URLSearchParams({
    title: `${words.titlePrefix} ${title}`,
    body: `${words.bodyPrefix} ${pageUrl}`,
  });
  return `https://github.com/${repository}/issues/new?${search.toString()}`;
};
