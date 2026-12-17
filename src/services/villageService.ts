/**
 * Public village (gram panchayat) directory + per-GP public profile.
 * No auth — anyone can browse any published village at /gp/:id.
 */
import { api, type ApiResponse } from './api';

export interface VillageListItem {
  id: number;
  gram_panchayat_name: string;
  panchayat_image: string | null;
  taluka_name: string | null;
  district_name: string | null;
}

export interface VillageOfficial {
  id: number;
  name: string;
  designation: string | null;
  phone: string | null;
  photo: string | null;
  seq: number;
}

export interface VillageNotice {
  id: number;
  title: string;
  body: string | null;
  category: string | null;
  created_at: string;
}

export interface VillageProfileData {
  base: {
    id: number;
    gram_panchayat_name: string;
    panchayat_image: string | null;
    taluka_name: string | null;
    district_name: string | null;
    ghar_upi_id?: string | null;
    pani_upi_id?: string | null;
    ghar_tax_scanner?: string | null;
    pani_tax_scanner?: string | null;
  } | null;
  profile: Record<string, any> | null;
  officials: VillageOfficial[];
  notices: VillageNotice[];
}

const villageService = {
  getVillages: async (): Promise<ApiResponse<VillageListItem[]>> => api.get('/public/villages'),
  getVillage: async (id: number | string): Promise<ApiResponse<VillageProfileData>> =>
    api.get(`/public/village/${id}`),
};

export default villageService;
