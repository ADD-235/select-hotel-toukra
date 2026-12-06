export type RoomImage = { url: string; alt?: string };

export type Room = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_per_night: number;
  capacity: number;
  units: number;
  amenities: string[];
  images: RoomImage[];
  status: "active" | "inactive" | "maintenance";
  is_demo: boolean;
};

export type Service = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  sort_order: number;
  status: "active" | "inactive";
};

export type HotelSettings = {
  hotel_name: string;
  slogan: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  logo: string | null;
  maps_url: string | null;
  about_text: string | null;
  booking_conditions: string | null;
  check_in_time: string | null;
  check_out_time: string | null;
};

export type GalleryImage = {
  id: string;
  url: string;
  caption: string | null;
  category: string | null;
  sort_order: number;
};
