-- FoodSave Customer marketplace demo data
-- Safe to re-run: updates only the 12 known demo surplus-food rows.
-- Does not insert/delete users, merchants, businesses, locations, orders, or payments.
-- Does not reset quantity_available or quantity_remaining.
-- Run manually only after reviewing the target database.

BEGIN;

UPDATE public.surplus_foods
SET
    package_category = CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN 'main_course'
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN 'main_course'
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN 'main_course'
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN 'bakery'
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN 'bakery'
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN 'bakery'
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN 'snacks'
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN 'snacks'
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN 'snacks'
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN 'beverages'
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN 'beverages'
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN 'beverages'
    END,
    estimated_portions = CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN 1
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN 1
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN 1
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN 2
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN 1
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN 2
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN 1
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN 1
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN 1
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN 1
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN 1
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN 1
    END,
    allergen_info = CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN 'Mengandung gandum/gluten, telur, dan kedelai. Kuah dapat mengandung bahan turunan susu.'
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN 'Mengandung kedelai dan kemungkinan telur. Periksa kembali bahan pelengkap kepada merchant.'
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN 'Mengandung susu, kedelai, dan telur.'
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN 'Mengandung gandum/gluten, susu, telur, dan kemungkinan kedelai.'
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN 'Mengandung susu, telur, dan gandum/gluten.'
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN 'Mengandung gandum/gluten dan kemungkinan susu serta telur.'
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN 'Mengandung gandum/gluten, kedelai, dan ayam. Dapat mengandung telur.'
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN 'Mengandung susu. Bumbu dapat mengandung kedelai.'
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN 'Mengandung udang/krustasea. Dapat mengandung gandum/gluten dan telur.'
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN 'Komposisi dapat mengandung pemanis atau perisa tambahan; konfirmasikan kepada merchant.'
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN 'Mengandung susu. Dapat mengandung kedelai.'
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN 'Komposisi dapat mengandung perisa dan pewarna tambahan; konfirmasikan kepada merchant.'
    END,
    description = CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN 'Paket kejutan ramen dengan mi dan kuah khas. Isi akhir mengikuti ketersediaan surplus pada hari pickup.'
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN 'Paket nasi goreng dengan sei sapi asap. Pelengkap dapat menyesuaikan stok harian.'
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN 'Paket rice bowl ayam dengan saus honey garlic butter. Komposisi akhir dapat menyesuaikan surplus hari ini.'
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN 'Paket brownies cokelat dengan sentuhan salted caramel. Potongan dan dekorasi mengikuti stok yang tersedia.'
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN 'Paket dessert matcha tiramisu ukuran personal. Lapisan dan topping dapat bervariasi.'
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN 'Paket churros dengan taburan gula kayu manis. Saus pendamping mengikuti ketersediaan.'
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN 'Paket gyoza ayam dengan kulit pangsit dan isian gurih. Jumlah aktual mengikuti paket yang disiapkan.'
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN 'Paket kentang goreng dengan bumbu parmesan truffle. Kondisi dan topping mengikuti batch surplus.'
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN 'Paket hakau udang kukus. Isi paket mengikuti jumlah surplus yang disiapkan merchant.'
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN 'Paket white tea dengan sentuhan leci dan mawar. Tingkat kemanisan dapat bervariasi.'
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN 'Paket iced latte dengan rasa sea salt caramel. Komposisi susu mengikuti resep merchant.'
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN 'Paket minuman soda rasa buah dengan sentuhan citrus. Warna dan garnish dapat bervariasi.'
    END,
    original_price = CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN 38000
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN 32000
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN 35000
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN 30000
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN 45000
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN 28000
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN 30000
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN 25000
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN 32000
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN 24000
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN 28000
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN 26000
    END,
    discount_price = CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN 20000
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN 18000
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN 19000
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN 15000
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN 25000
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN 14000
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN 16000
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN 14000
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN 18000
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN 12000
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN 15000
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN 13000
    END,
    pickup_start_time = (CURRENT_DATE + INTERVAL '1 day') + CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN TIME '18:00'
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN TIME '17:00'
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN TIME '19:00'
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN TIME '16:00'
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN TIME '17:00'
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN TIME '18:00'
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN TIME '17:00'
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN TIME '18:00'
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN TIME '19:00'
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN TIME '10:00'
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN TIME '11:00'
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN TIME '12:00'
    END,
    pickup_end_time = (CURRENT_DATE + INTERVAL '1 day') + CASE id
        WHEN 'f1000000-0000-4000-a000-000000000001' THEN TIME '20:00'
        WHEN 'f1000000-0000-4000-a000-000000000002' THEN TIME '19:00'
        WHEN 'f1000000-0000-4000-a000-000000000003' THEN TIME '21:00'
        WHEN 'f2000000-0000-4000-a000-000000000001' THEN TIME '18:00'
        WHEN 'f2000000-0000-4000-a000-000000000002' THEN TIME '19:00'
        WHEN 'f2000000-0000-4000-a000-000000000003' THEN TIME '20:00'
        WHEN 'f3000000-0000-4000-a000-000000000001' THEN TIME '19:00'
        WHEN 'f3000000-0000-4000-a000-000000000002' THEN TIME '20:00'
        WHEN 'f3000000-0000-4000-a000-000000000003' THEN TIME '21:00'
        WHEN 'f4000000-0000-4000-a000-000000000001' THEN TIME '12:00'
        WHEN 'f4000000-0000-4000-a000-000000000002' THEN TIME '13:00'
        WHEN 'f4000000-0000-4000-a000-000000000003' THEN TIME '14:00'
    END,
    expiry_time = (CURRENT_DATE + INTERVAL '1 day') + TIME '23:59:59',
    updated_at = CURRENT_TIMESTAMP
WHERE id IN (
    'f1000000-0000-4000-a000-000000000001',
    'f1000000-0000-4000-a000-000000000002',
    'f1000000-0000-4000-a000-000000000003',
    'f2000000-0000-4000-a000-000000000001',
    'f2000000-0000-4000-a000-000000000002',
    'f2000000-0000-4000-a000-000000000003',
    'f3000000-0000-4000-a000-000000000001',
    'f3000000-0000-4000-a000-000000000002',
    'f3000000-0000-4000-a000-000000000003',
    'f4000000-0000-4000-a000-000000000001',
    'f4000000-0000-4000-a000-000000000002',
    'f4000000-0000-4000-a000-000000000003'
)
AND status = 'active'
AND quantity_remaining > 0;

COMMIT;

-- Verification query (read-only):
-- SELECT id, title, package_category, original_price, discount_price,
--        pickup_start_time, pickup_end_time, expiry_time, quantity_remaining
-- FROM public.surplus_foods
-- WHERE status = 'active' AND quantity_remaining > 0
-- ORDER BY pickup_start_time;
