-- Rebuilt in a single transaction. Explicit grains and constraints enforce the contracts.
CREATE TABLE warehouse.dim_customer AS
SELECT customer_id, customer_unique_id, customer_city AS city, customer_state AS state FROM raw.customers;
ALTER TABLE warehouse.dim_customer ADD PRIMARY KEY (customer_id);
CREATE INDEX ON warehouse.dim_customer(customer_unique_id);
CREATE TABLE warehouse.dim_merchant AS
SELECT seller_id AS merchant_id, seller_city AS city, seller_state AS state FROM raw.sellers;
ALTER TABLE warehouse.dim_merchant ADD PRIMARY KEY (merchant_id);
CREATE TABLE warehouse.dim_product AS
SELECT p.product_id, p.product_category_name AS category_pt, t.product_category_name_english AS category_en
FROM raw.products p LEFT JOIN raw.translation t USING(product_category_name);
ALTER TABLE warehouse.dim_product ADD PRIMARY KEY(product_id);
CREATE TABLE warehouse.fact_item AS
SELECT order_id, order_item_id::int AS item_number, product_id, seller_id AS merchant_id,
       price::numeric(14,2) AS price, freight_value::numeric(14,2) AS freight
FROM raw.items;
ALTER TABLE warehouse.fact_item ADD PRIMARY KEY(order_id,item_number);
ALTER TABLE warehouse.fact_item ADD FOREIGN KEY(merchant_id) REFERENCES warehouse.dim_merchant;
ALTER TABLE warehouse.fact_item ADD FOREIGN KEY(product_id) REFERENCES warehouse.dim_product;
ALTER TABLE warehouse.fact_item ADD CHECK(price >= 0 AND freight >= 0);
CREATE TABLE warehouse.fact_order AS
WITH item AS (
 SELECT order_id, sum(price) AS item_value, sum(freight) AS freight, count(*) AS items FROM warehouse.fact_item GROUP BY 1
), payment AS (
 SELECT order_id, sum(payment_value::numeric(14,2)) AS payment_value, count(*) AS payment_rows FROM raw.payments GROUP BY 1
), review AS (
 -- One review per order: latest answer, latest creation, review_id, score tie breaker.
 SELECT DISTINCT ON(order_id) order_id, review_score::int AS review_score
 FROM raw.reviews ORDER BY order_id, review_answer_timestamp DESC NULLS LAST,
 review_creation_date DESC NULLS LAST, review_id DESC, review_score DESC
)
SELECT o.order_id, o.customer_id, c.customer_unique_id, o.order_status AS status,
 o.order_purchase_timestamp::timestamp AS purchased_at,
 o.order_delivered_customer_date::timestamp AS delivered_at,
 o.order_estimated_delivery_date::timestamp AS estimated_at,
 coalesce(i.item_value,0)::numeric(14,2) AS item_value,
 coalesce(i.freight,0)::numeric(14,2) AS freight,
 coalesce(i.items,0)::int AS items,
 p.payment_value, coalesce(p.payment_rows,0)::int AS payment_rows, r.review_score,
 o.order_status NOT IN ('canceled','unavailable') AND coalesce(i.items,0)>0 AS eligible,
 CASE WHEN o.order_status='delivered' AND o.order_delivered_customer_date IS NOT NULL
 AND o.order_estimated_delivery_date IS NOT NULL
 THEN o.order_delivered_customer_date::date > o.order_estimated_delivery_date::date END AS late
FROM raw.orders o JOIN warehouse.dim_customer c USING(customer_id)
LEFT JOIN item i USING(order_id) LEFT JOIN payment p USING(order_id) LEFT JOIN review r USING(order_id);
ALTER TABLE warehouse.fact_order ADD PRIMARY KEY(order_id);
ALTER TABLE warehouse.fact_order ADD FOREIGN KEY(customer_id) REFERENCES warehouse.dim_customer;
ALTER TABLE warehouse.fact_order ADD CHECK(review_score BETWEEN 1 AND 5);
ALTER TABLE warehouse.fact_item ADD FOREIGN KEY(order_id) REFERENCES warehouse.fact_order;
CREATE INDEX ON warehouse.fact_order(purchased_at);
CREATE TABLE warehouse.fact_merchant_order AS
SELECT order_id, merchant_id, sum(price)::numeric(14,2) AS item_value,
 sum(freight)::numeric(14,2) AS freight, count(*)::int AS items
FROM warehouse.fact_item GROUP BY 1,2;
ALTER TABLE warehouse.fact_merchant_order ADD PRIMARY KEY(order_id,merchant_id);
ALTER TABLE warehouse.fact_merchant_order ADD FOREIGN KEY(order_id) REFERENCES warehouse.fact_order;
ALTER TABLE warehouse.fact_merchant_order ADD FOREIGN KEY(merchant_id) REFERENCES warehouse.dim_merchant;
CREATE INDEX ON warehouse.fact_merchant_order(merchant_id);
