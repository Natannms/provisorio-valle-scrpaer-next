export interface IScrapersService {
  youtubeJob(accessToken: string, payload: any): Promise<any>;
  instagramJob(accessToken: string, payload: any): Promise<any>;
  googleMapsJob(accessToken: string, payload: any): Promise<any>;
  youtubeChannel(accessToken: string, payload: any): Promise<any>;
  youtubeComments(accessToken: string, payload: any): Promise<any>;
  youtubeShorts(accessToken: string, payload: any): Promise<any>;
  youtubeVideo(accessToken: string, payload: any): Promise<any>;
}
