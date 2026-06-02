import os
from typing import Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="UP IN THE L API", version="2.0.0")

# CORS: Allow your frontend origin (update with your actual public URL)
origins = [
    "https://legendary-giggle-p7rj9wv56pp4f5gr-5173.app.github.dev",  # your React app
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Explicit OPTIONS handler to ensure preflight responses
@app.options("/{path:path}")
async def preflight_handler():
    return {}

supabase = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))

# ---------- Pydantic Models ----------
class BookingRequest(BaseModel):
    booking_type: str
    item_id: str
    item_name: str
    total_amount: float
    guest_name: str
    guest_email: str
    user_id: Optional[str] = None
    artist_name: Optional[str] = None
    event_date: Optional[str] = None
    event_location: Optional[str] = None
    message: Optional[str] = None

class NominationRequest(BaseModel):
    nominator_name: str
    nominator_email: str
    nominee_name: str
    nominee_age: int
    nominee_field: str
    reason: str

# ---------- Root & Health ----------
@app.get("/")
def root():
    return {"message": "UP IN THE L API is running"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

# ---------- Home ----------
@app.get("/api/trending")
def get_trending():
    return [
        {"category": "🎵 Music", "title": "Tsepo Tshola Tribute Concert – This Saturday at Maseru Stadium", "link": "#"},
        {"category": "⚽ Sports", "title": "Likuena vs. Bafana Bafana: Tickets now on sale", "link": "#"},
        {"category": "💼 Business", "title": "Sekhametsi Consortium announces new youth investment fund", "link": "#"},
        {"category": "🎨 Art", "title": "Morija Arts & Cultural Festival – Call for artists", "link": "#"},
    ]

@app.get("/api/top35")
def get_top35():
    result = supabase.table("top35").select("*").execute()
    return result.data

# ---------- Culture ----------
@app.get("/api/art")
def get_art(limit: int = 30, offset: int = 0, search: str = ""):
    query = supabase.table("art").select("*, visual_artists(name)")
    if search:
        query = query.ilike("title", f"%{search}%")
    result = query.range(offset, offset+limit-1).execute()
    return result.data

@app.get("/api/fashion")
def get_fashion(limit: int = 30, offset: int = 0, search: str = ""):
    query = supabase.table("clothing_items").select("*, fashion_brands(name)")
    if search:
        query = query.ilike("name", f"%{search}%")
    result = query.range(offset, offset+limit-1).execute()
    return result.data

@app.get("/api/artists")
def get_artists():
    result = supabase.table("artists").select("*").order("name").execute()
    return result.data

@app.post("/api/follows")
def follow_artist(user_id: str, artist_id: str):
    supabase.table("follows").insert({"user_id": user_id, "artist_id": artist_id}).execute()
    return {"message": "Followed"}

@app.delete("/api/follows")
def unfollow_artist(user_id: str, artist_id: str):
    supabase.table("follows").delete().eq("user_id", user_id).eq("artist_id", artist_id).execute()
    return {"message": "Unfollowed"}

@app.get("/api/follows/{user_id}")
def get_followed_artists(user_id: str):
    result = supabase.table("follows").select("artist_id, artists(*)").eq("user_id", user_id).execute()
    return result.data

@app.get("/api/artists/by-district/{district}")
def get_artists_by_district(district: str):
    # Assumes artists have a 'district' column
    result = supabase.table("artists").select("*").eq("district", district).execute()
    return result.data

@app.get("/api/music/top30")
def get_top30_songs():
    result = supabase.table("music").select("id, title, artist_id, stream_count, audio_url, artists(name)").order("stream_count", desc=True).limit(30).execute()
    return result.data

@app.post("/api/music/stream")
def log_stream(song_id: str, user_id: Optional[str] = None):
    supabase.table("streams").insert({"song_id": song_id, "user_id": user_id}).execute()
    return {"message": "Stream logged"}

@app.get("/api/artists/{artist_id}/songs")
def get_artist_songs(artist_id: str):
    result = supabase.table("music").select("id, title, stream_count, audio_url").eq("artist_id", artist_id).execute()
    return result.data

@app.post("/api/follows/brands")
def follow_brand(user_id: str, brand_id: str):
    supabase.table("follows_brands").insert({"user_id": user_id, "brand_id": brand_id}).execute()
    return {"message": "Followed"}

@app.delete("/api/follows/brands")
def unfollow_brand(user_id: str, brand_id: str):
    supabase.table("follows_brands").delete().eq("user_id", user_id).eq("brand_id", brand_id).execute()
    return {"message": "Unfollowed"}

@app.get("/api/follows/brands/{user_id}")
def get_followed_brands(user_id: str):
    result = supabase.table("follows_brands").select("brand_id, fashion_brands(*)").eq("user_id", user_id).execute()
    return result.data

@app.get("/api/brands/discover")
def discover_brands():
    # Get brands with highest number of clothing items or likes
    result = supabase.table("fashion_brands").select("*").order("created_at", desc=True).limit(12).execute()
    return result.data

# ---------- Explore ----------
@app.get("/api/explore/accommodations")
def get_accommodations():
    return [
        {"id": "acc1", "name": "Avani Lesotho", "type": "Hotel", "location": "Maseru", "price_per_night": 1200, "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400", "description": "Luxury hotel.", "amenities": ["Pool", "Spa"]},
        {"id": "acc2", "name": "The Maseru Sun", "type": "Hotel", "location": "Maseru", "price_per_night": 950, "image": "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=400", "description": "Casino hotel.", "amenities": ["Casino", "Bar"]},
        {"id": "acc3", "name": "Blue Mountain Inn", "type": "Lodge", "location": "Teyateyaneng", "price_per_night": 750, "image": "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400", "description": "Cosy lodge.", "amenities": ["Fireplace", "Garden"]},
    ]

@app.get("/api/explore/restaurants")
def get_restaurants():
    return [
        {"id": "res1", "name": "Piri Piri", "cuisine": "Portuguese", "location": "Maseru", "avg_price": 350, "image": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400"},
        {"id": "res2", "name": "Nello's Pizza", "cuisine": "Italian", "location": "Maseru", "avg_price": 250, "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400"},
        {"id": "res3", "name": "The Courtyard", "cuisine": "International", "location": "Maseru", "avg_price": 400, "image": "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400"},
    ]

@app.get("/api/explore/attractions")
def get_attractions():
    return [
        {"id": "att1", "name": "Maletsunyane Falls", "duration": "Full day", "price": 800, "image": "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=400"},
        {"id": "att2", "name": "Sani Pass 4x4", "duration": "Half day", "price": 1200, "image": "https://images.unsplash.com/photo-1547141648-2c0a2a1c5e3e?w=400"},
        {"id": "att3", "name": "Thaba-Bosiu", "duration": "2-3 hours", "price": 450, "image": "https://images.unsplash.com/photo-1587574293340-e0011c4e9ecf?w=400"},
    ]

# ---------- Bookings ----------
@app.post("/api/bookings")
def create_booking(booking: BookingRequest):
    if booking.booking_type in ["accommodation", "dining", "attraction"]:
        if not booking.guest_name or not booking.guest_email:
            raise HTTPException(status_code=400, detail="Guest name and email required")
    result = supabase.table("bookings").insert(booking.dict()).execute()
    return {"message": "Booking confirmed", "id": result.data[0]["id"] if result.data else None}

# ---------- Nominations ----------
@app.post("/api/nominations")
def submit_nomination(nomination: NominationRequest):
    supabase.table("nominations").insert(nomination.dict()).execute()
    return {"message": "Nomination submitted"}

# ---------- User ----------
@app.get("/api/user/profile/{user_id}")
def get_user_profile(user_id: str):
    result = supabase.table("user_profiles").select("*").eq("id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="User not found")
    return result.data[0]

@app.put("/api/user/upgrade")
def upgrade_user(user_id: str, plan_type: str):
    amount = 100 if plan_type == "monthly" else 875
    end_date = datetime.now()
    if plan_type == "monthly":
        end_date = end_date.replace(month=end_date.month + 1)
    else:
        end_date = end_date.replace(year=end_date.year + 1)
    supabase.table("user_profiles").update({
        "subscription_tier": "premium",
        "subscription_end_date": end_date.isoformat()
    }).eq("id", user_id).execute()
    supabase.table("payments").insert({
        "user_id": user_id,
        "amount": amount,
        "plan_type": plan_type,
        "payment_method": "simulated",
        "status": "completed"
    }).execute()
    return {"message": "Upgrade successful"}

@app.get("/api/explore/districts")
def get_districts():
    try:
        result = supabase.table("districts").select("*").execute()
        return result.data
    except Exception as e:
        print(f"Error fetching districts: {e}")
        return []

@app.get("/api/explore/{district}/accommodations")
def get_accommodations_by_district(district: str):
    try:
        result = supabase.table("accommodations").select("*").eq("district", district).execute()
        return result.data
    except Exception as e:
        print(f"Error fetching accommodations for {district}: {e}")
        return []

@app.get("/api/explore/{district}/attractions")
def get_attractions_by_district(district: str):
    try:
        result = supabase.table("attractions").select("*").eq("district", district).execute()
        return result.data
    except Exception as e:
        print(f"Error fetching attractions for {district}: {e}")
        return []

@app.get("/api/explore/{district}/packages")
def get_packages_by_district(district: str):
    try:
        result = supabase.table("tourism_packages").select("*").eq("district", district).execute()
        return result.data
    except Exception as e:
        print(f"Error fetching packages for {district}: {e}")
        return []

@app.post("/api/orders")
def create_order(order: dict):
    result = supabase.table("orders").insert(order).execute()
    return {"message": "Order created", "id": result.data[0]["id"]}

# ---------- Admin ----------
@app.get("/api/admin/stats")
def get_admin_stats():
    return {
        "daily_arrivals": [120, 135, 148, 162, 189, 210],
        "avg_stay": [1.5, 1.6, 1.7, 1.8, 1.9, 2.0],
        "top_packages": [
            {"name": "Lesotho Highlands Explorer", "bookings": 342},
            {"name": "Sani Pass & Cultural Village", "bookings": 287},
            {"name": "Maseru City & Craft Tour", "bookings": 156}
        ],
        "rsa_visitors_percent": 32
    }