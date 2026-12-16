export const AI_INFERENCE_GATEWAY = Symbol('AI_INFERENCE_GATEWAY');

export interface AiDetectionItem {
  track_id: string;
  person_id: number;
  frame_id: number;
  bbox: number[];
  confidence: number;
  action: string;
  face_detected: boolean;
  face_encoding?: number[] | null;
  face_confidence?: number | null;
  violation_detected?: boolean;
  violation_type?: string | null;
  violation_severity?: string | null;
  violation_description?: string | null;
  timestamp: string;
}

export interface AiInferenceResult {
  detections: AiDetectionItem[];
  violations: AiDetectionItem[];
  total_persons: number;
  timestamp: string;
}

export interface IAiInferenceGateway {
  detectPersons(
    imageBuffer: Buffer,
    fileName: string,
    cameraId: string,
    location?: string,
  ): Promise<AiInferenceResult>;
}
