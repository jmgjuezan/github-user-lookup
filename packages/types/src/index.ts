export interface GitHubRepository {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  stars: number;
  language: string | null;
  fork: boolean;
}

export interface GitHubUserLookupResponse {
  login: string;
  name: string;
  avatar: string;
  publicRepos: number;
  topRepos: GitHubRepository[];
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
