import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1787664730327 implements MigrationInterface {
    name = 'InitialSchema1787664730327'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."purchase_requests_status_enum" AS ENUM('pending', 'payment_authorized', 'paid', 'completed', 'payment_failed', 'refunded', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "purchase_requests" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "quantity" integer NOT NULL, "requested_date" date NOT NULL, "requested_time" character varying NOT NULL, "message" text, "base_amount_cents" integer NOT NULL, "buyer_fee_cents" integer NOT NULL, "seller_fee_cents" integer NOT NULL, "buyer_total_cents" integer NOT NULL, "seller_net_cents" integer NOT NULL, "application_fee_cents" integer NOT NULL, "stripe_payment_intent_id" character varying, "status" "public"."purchase_requests_status_enum" NOT NULL DEFAULT 'pending', "product_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_92d20d6b8ff0f5bf0deef9e8749" UNIQUE ("stripe_payment_intent_id"), CONSTRAINT "PK_f3c5a8ff7bd4338f4c860925c8f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."products_status_enum" AS ENUM('draft', 'published')`);
        await queryRunner.query(`CREATE TABLE "products" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "description" text NOT NULL, "unit_price_cents" integer NOT NULL, "location" character varying NOT NULL, "harvest_day" character varying NOT NULL, "day_period" character varying NOT NULL, "estimated_quantity" integer, "product_type" character varying, "status" "public"."products_status_enum" NOT NULL DEFAULT 'draft', "seller_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "sellers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "email" character varying NOT NULL, "stripe_account_id" character varying, "charges_enabled" boolean NOT NULL DEFAULT false, "payouts_enabled" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_60a049dd3231ed458dccfdaf406" UNIQUE ("email"), CONSTRAINT "UQ_ee525627f7d33aa5dc81f5b1d58" UNIQUE ("stripe_account_id"), CONSTRAINT "PK_97337ccbf692c58e6c7682de8a2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "purchase_requests" ADD CONSTRAINT "FK_19ec476b67cadbdbbb0aaa3068f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "FK_425ee27c69d6b8adc5d6475dcfe" FOREIGN KEY ("seller_id") REFERENCES "sellers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "FK_425ee27c69d6b8adc5d6475dcfe"`);
        await queryRunner.query(`ALTER TABLE "purchase_requests" DROP CONSTRAINT "FK_19ec476b67cadbdbbb0aaa3068f"`);
        await queryRunner.query(`DROP TABLE "sellers"`);
        await queryRunner.query(`DROP TABLE "products"`);
        await queryRunner.query(`DROP TYPE "public"."products_status_enum"`);
        await queryRunner.query(`DROP TABLE "purchase_requests"`);
        await queryRunner.query(`DROP TYPE "public"."purchase_requests_status_enum"`);
    }

}
