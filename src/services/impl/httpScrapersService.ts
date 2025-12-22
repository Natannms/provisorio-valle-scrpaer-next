import { HttpClient } from "@/services/http";
import { IScrapersService } from "@/services/scrapers";

export class HttpScrapersService implements IScrapersService {
  constructor(private http: HttpClient) {}

  youtubeJob(accessToken: string, payload: any) {
    return this.http.request("POST", "/scraper/youtube", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }

  instagramJob(accessToken: string, payload: any) {
    return this.http.request("POST", "/scraper/instagram", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }

  googleMapsJob(accessToken: string, payload: any) {
    return this.http.request("POST", "/scraper/google-maps", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }

  youtubeChannel(accessToken: string, payload: any) {
    return this.http.request("POST", "/scrapers/youtube/channel", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }

  youtubeComments(accessToken: string, payload: any) {
    return this.http.request("POST", "/scrapers/youtube/commentsAn", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }

  youtubeShorts(accessToken: string, payload: any) {
    return this.http.request("POST", "/scrapers/youtube/shorts", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }

  youtubeVideo(accessToken: string, payload: any) {
    return this.http.request("POST", "/scrapers/youtube/video", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { payload },
    });
  }
}
