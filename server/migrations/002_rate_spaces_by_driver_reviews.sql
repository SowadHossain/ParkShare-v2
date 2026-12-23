-- A space's rating counted the host's reviews of drivers. Run this once in the Supabase SQL editor.

-- v_spots: spots enriched with host info and aggregate ratings
CREATE OR REPLACE VIEW v_spots AS
SELECT
  s.id, s.host_id, s.title, s.description, s.address,
  s.latitude, s.longitude, s.hourly_price, s.vehicle_size,
  s.rules, s.available_from, s.available_to, s.is_active,
  s.images, s.created_at,
  u.name  AS host_name,
  u.phone AS host_phone,
  COALESCE(AVG(r.rating), 0)::FLOAT AS avg_rating,
  COUNT(DISTINCT r.id)              AS review_count,
  COUNT(DISTINCT b.id)              AS booking_count
FROM spots s
JOIN users u ON u.id = s.host_id
LEFT JOIN bookings b ON b.spot_id = s.id
LEFT JOIN reviews  r ON r.booking_id = b.id AND r.reviewee_id = s.host_id
GROUP BY s.id, u.name, u.phone;

-- search_spots: dynamic spot search with location + filter support
CREATE OR REPLACE FUNCTION search_spots(
  p_lat          DOUBLE PRECISION DEFAULT NULL,
  p_lng          DOUBLE PRECISION DEFAULT NULL,
  p_max_price    DOUBLE PRECISION DEFAULT NULL,
  p_min_rating   DOUBLE PRECISION DEFAULT NULL,
  p_vehicle_size TEXT             DEFAULT NULL,
  p_start_time   TIMESTAMPTZ      DEFAULT NULL,
  p_end_time     TIMESTAMPTZ      DEFAULT NULL,
  p_radius       DOUBLE PRECISION DEFAULT 5
)
RETURNS TABLE (
  id            INTEGER,
  host_id       INTEGER,
  title         VARCHAR,
  description   TEXT,
  address       VARCHAR,
  latitude      NUMERIC,
  longitude     NUMERIC,
  hourly_price  NUMERIC,
  vehicle_size  VARCHAR,
  rules         TEXT,
  available_from TIME,
  available_to   TIME,
  is_active      BOOLEAN,
  images         TEXT[],
  created_at     TIMESTAMPTZ,
  host_name      VARCHAR,
  host_phone     VARCHAR,
  avg_rating     DOUBLE PRECISION,
  review_count   BIGINT,
  booking_count  BIGINT
)
LANGUAGE plpgsql AS $$
DECLARE
  v_lat_delta DOUBLE PRECISION;
  v_lng_delta DOUBLE PRECISION;
BEGIN
  IF p_lat IS NOT NULL THEN
    v_lat_delta := p_radius / 111.0;
    v_lng_delta := p_radius / (111.0 * COS(p_lat * PI() / 180.0));
  END IF;

  RETURN QUERY
  SELECT
    s.id, s.host_id, s.title, s.description, s.address,
    s.latitude, s.longitude, s.hourly_price, s.vehicle_size,
    s.rules, s.available_from, s.available_to, s.is_active,
    s.images, s.created_at,
    u.name::VARCHAR,
    u.phone::VARCHAR,
    COALESCE(AVG(r.rating), 0)::DOUBLE PRECISION,
    COUNT(DISTINCT r.id),
    COUNT(DISTINCT bk.id)
  FROM spots s
  JOIN users    u  ON u.id = s.host_id
  LEFT JOIN bookings bk ON bk.spot_id = s.id
  LEFT JOIN reviews  r  ON r.booking_id = bk.id AND r.reviewee_id = s.host_id
  WHERE s.is_active = true
    AND (p_lat IS NULL OR s.latitude  BETWEEN p_lat - v_lat_delta AND p_lat + v_lat_delta)
    AND (p_lng IS NULL OR s.longitude BETWEEN p_lng - v_lng_delta AND p_lng + v_lng_delta)
    AND (p_max_price    IS NULL OR s.hourly_price <= p_max_price)
    AND (p_vehicle_size IS NULL OR s.vehicle_size = p_vehicle_size)
    AND (
      p_start_time IS NULL OR p_end_time IS NULL OR
      s.id NOT IN (
        SELECT spot_id FROM bookings
        WHERE status IN ('paid','active')
          AND start_time < p_end_time
          AND end_time   > p_start_time
      )
    )
  GROUP BY s.id, u.name, u.phone
  HAVING (p_min_rating IS NULL OR COALESCE(AVG(r.rating), 0) >= p_min_rating)
  ORDER BY COALESCE(AVG(r.rating), 0) DESC, s.hourly_price ASC
  LIMIT 100;
END;
$$;
