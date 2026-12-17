
export interface MapFilter {
  id: number;
  name: string;
  color: string;
}

export interface MapPinpoint {
  id: number;
  title: string;
  description: string;
  hoverText: string | null;
  hoverImageUrl: string | null;
  address: string | null;
  media: {
    id: number;
    url: string;
    fileName: string;
    mimeType: string;
  }[];
  latitude: number;
  longitude: number;
  courseId: number;
  courseName: string;
  courseColor: string;
  labelId: number;
  labelName: string;
  labelColor: string;
}

export interface PublicPinpointsResponse {
  pinpoints: MapPinpoint[];
  courses: MapFilter[];
  labels: MapFilter[];
}