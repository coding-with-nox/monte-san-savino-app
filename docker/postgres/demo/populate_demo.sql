-- Demo data for LOCAL use only (docker-compose.demo.yml). Never load it on a real database.
-- Generated on 2026-12-01 from the backend demo seed (backend/src/bootstrap/demoScenario.ts).
-- Accounts and passwords: docs/demo-data.md. Dates are moved to today at the end of the file.
--
-- PostgreSQL database dump
--


-- Dumped from database version 16.12 (Debian 16.12-1.pgdg13+1)
-- Dumped by pg_dump version 16.12 (Debian 16.12-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: award_brackets; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('bf3a1dac-9752-4638-9873-7eb04cfe3946', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'None', 0, 0, 3, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('709335c5-c6ea-4526-ba5f-af1efb927c60', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Highly Commended', 1, 4, 6, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('092d35fa-8c8b-4443-8879-9c2feaa6bb8d', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Bronze', 2, 7, 8, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('99fcb09b-a218-4181-b357-8c76ec20cf5d', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Silver', 3, 9, 10, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('0317ca42-c0f1-4257-9a9a-d762f1a41992', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Gold', 4, 11, 12, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('d58794b2-84ad-4ad5-9f33-98114b7a7443', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'None', 0, 0, 3, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('1b52fad3-c3f1-433a-955a-03797cbfc8a1', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Highly Commended', 1, 4, 6, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('d5661b1e-0820-4dc4-8b3a-0f9fabc39a66', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Bronze', 2, 7, 8, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('95ca6d33-aa64-4cb3-b7ad-69e50379b7d2', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Silver', 3, 9, 10, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;
INSERT INTO public.award_brackets (id, event_id, medal_label, medal_rank, low_limit, high_limit, created_at) VALUES ('d23ed0b8-8f08-417c-80c6-b04e4ee87721', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Gold', 4, 11, 12, '2026-12-01 12:24:24.018512') ON CONFLICT DO NOTHING;


--
-- Data for Name: awards; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('aaaf45ed-eff6-488c-a4af-77a1efdc7ab8', '25833aa1-214c-45fe-8812-417fe5debe3c', '27b16d56-d774-426e-a652-e85258d38ddf', 8, 'Bronze', 2, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.043662') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('e1b3be48-08da-4d0e-a3d5-cd76cc9aa19f', '25833aa1-214c-45fe-8812-417fe5debe3c', '53901b67-4e58-4b2d-9d42-428a5002c30f', 5, 'Highly Commended', 1, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.043662') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('3d8f9e9b-0616-4efd-8546-ec42e34f64fe', '48585670-c622-4fc4-a823-9b2dce38997b', '23bca476-939e-413b-a196-a9075999b16b', 11, 'Gold', 4, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.132448') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('bcf698e6-3930-4012-966d-de99abca7b5f', '48585670-c622-4fc4-a823-9b2dce38997b', 'df6c6790-ecbd-4c87-90b5-b641847f94f0', 9, 'Silver', 3, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.132448') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('db1409f8-63cc-43fd-aaf5-bb2b02a9ebad', '48585670-c622-4fc4-a823-9b2dce38997b', '9fe676df-fbf9-4693-ac42-9e700b391ae4', 7, 'Bronze', 2, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.132448') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('694d6662-2290-4516-8e00-bb10ab34884c', '69171cef-595e-43c5-9965-a31e056c6cd9', '18b8572d-a80b-4547-a963-41189936e861', 12, 'Gold', 4, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.160731') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('aa7b0070-cacc-42ba-b737-e8f4a67718b4', '69171cef-595e-43c5-9965-a31e056c6cd9', 'bd55ad0d-cb65-4c67-b861-6c798d77bff0', 9, 'Silver', 3, 'aggregate', '["DISCORDANT_VOTES"]', NULL, NULL, '2026-12-01 12:24:24.160731') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('05cdafab-8750-4ef5-81c9-4cb9d782ad14', '69171cef-595e-43c5-9965-a31e056c6cd9', '44a4faf2-55eb-4ede-8b59-f1a66568e91c', 6, 'Highly Commended', 1, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.160731') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('819d1ad7-a23d-4a73-a1cd-0390b60dca24', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', 'f16f4d56-2c9f-43a0-9a9b-c2cfaf966ebe', 10, 'Silver', 3, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.236289') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('6f769b0d-f93f-4e81-b4eb-a3a8b9fa9088', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', '7609ad60-5309-483a-824d-5cc6a3a5e83b', 7, 'Bronze', 2, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.236289') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('aecede29-809b-4135-a4f1-41c79b3d9c9b', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', 'cf7e0b74-6034-44f7-90f0-436c634113d7', 4, 'Highly Commended', 1, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.236289') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('8bcfe4b3-ddcd-43e1-a242-7efcbf0783be', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', '4abdd9c9-e5f3-4c64-9d51-3e3c80b21a91', 11, 'Gold', 4, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.305058') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('c73b4e2d-5e33-41d2-8b8d-5b8a6b54abb0', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', '1f7652fe-6c68-4008-bfb8-d95c472e3752', 9, 'Silver', 3, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.305058') ON CONFLICT DO NOTHING;
INSERT INTO public.awards (id, category_id, model_id, total_score, medal_label, medal_rank, source, issues, override_note, overridden_by, frozen_at) VALUES ('436494c5-5781-4f24-a8c4-c757ca42ead6', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 10, 'Silver', 3, 'aggregate', NULL, NULL, NULL, '2026-12-01 12:24:24.305058') ON CONFLICT DO NOTHING;


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('4a494705-4896-458f-90ab-68bdfa2fda3e', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Historical', 'open', 6, '5', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 5, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('1347cda5-ef7b-4773-bab3-5ff81d7b7694', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Historical', 'open', 7, '6', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 6, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('17bb21c3-939a-458f-af70-21fab94c08e5', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Fantasy', 'open', 8, '7', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 7, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('e285788d-2fde-4ba5-9241-9c4e0765de4a', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Fantasy', 'open', 9, '8', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 8, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('36f960c1-c7ad-4c19-b538-e8983b1b6648', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Storytelling', 'open', 10, '9', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 9, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('c2d74a4d-b365-4209-84c7-5f591e2a44cd', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Storytelling', 'open', 11, '10', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 10, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('15cf29d9-1cff-4043-b5e6-2723188348d6', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Sculpting', 'open', 12, '11', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 11, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('0f3bf148-e678-4207-bc49-29e84eb99fc1', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Sculpting', 'open', 13, '12', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 12, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('7091b811-7a95-4cfa-a35b-819eedb9d88f', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Military Modelling - Unaltered', 'open', 14, '13', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 13, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('cd4e6168-a05b-4707-afb0-49ed40b68ac8', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Military Modelling - Unaltered', 'open', 15, '14', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 14, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('5119fac9-abe2-44bd-a465-1efa4ea8878c', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Military Modelling - Converted', 'open', 16, '15', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 15, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('5fb43326-9590-4ee9-a8d2-b085d5d286e6', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Military Modelling - Converted', 'open', 17, '16', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 16, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('f75ec184-2c2e-45d1-892d-75c46ddc726e', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Ordnance Military Modelling', 'open', 18, '17', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', NULL, 17, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('300eaee6-e34a-4c21-a757-a6b0ad11583f', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Military Modelling Diorama', 'open', 19, '18', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 18, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('bcdf6562-78cd-45fd-8978-febf4e7d6fb0', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Military Modelling Diorama', 'open', 20, '19', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 19, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('fab92fc5-e17a-4e74-8d87-29a3ed9d12d0', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Sci-fi - Unaltered', 'open', 21, '20', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 20, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('b826fb21-0576-4db2-94df-062257f3ac94', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Sci-fi - Unaltered', 'open', 22, '21', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 21, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('f206f3f9-e912-4cd5-b245-ed0ddc79884e', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Sci-fi - Converted', 'open', 23, '22', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 22, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('ff5669ba-045b-4b28-bde3-6eeb4ee2cca8', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Sci-fi - Converted', 'open', 24, '23', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 23, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('6867e304-2c1a-4e20-ba4f-3b494a8828cd', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Sci-fi Diorama', 'open', 25, '24', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', NULL, 24, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('36f1d5a4-22e8-4458-89e6-354a3b20b6c8', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Cow Contest', 'open', 26, '25', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', NULL, 25, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('35d5027f-20dc-4f16-b6ca-78cb0ecd08a5', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Out Of Competition', 'open', 27, '26', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', NULL, 26, true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('fb7c0fe7-fbc9-4bfe-9eda-dd94b86fb44a', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Time Chronicles Painting', 'open', 28, '27', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 27, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('aefd9bfe-8421-4b64-ac34-eeaea1501ede', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Time Chronicles Painting', 'open', 29, '28', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 28, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('759dcbf2-ef4d-4498-bfc3-3a79ac25eb72', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Time Chronicles', 'open', 30, '29', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 29, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('3a38cd3a-ff3e-42cd-a365-79ae2604c319', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Time Chronicles', 'open', 31, '30', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 30, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('c83552f4-0d79-4bc8-a583-59d84e9c3e75', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Open Ordnance Time Chronicles', 'open', 32, '31', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', NULL, 31, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('6e3d1d17-8cfa-437b-8fdb-b5e2092edca6', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Ordnance Time Chronicles Diorama', 'open', 33, '32', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', NULL, 32, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('c795dfb3-56b3-4950-b726-ec01018449cd', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Juniors', 'open', 34, '0', 'd522bf95-5a83-4627-860a-9475ce3cda4a', NULL, 0, false, true) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('07412d77-734a-4315-9e23-52e016c36b58', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Historical Painting', 'open', 35, '1', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 1, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('1f1f8850-c6a5-4d52-aa34-020d03cd57b1', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Historical Painting', 'open', 36, '2', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 2, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('35da83ed-4008-4e11-b270-0379b3a6d33b', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Fantasy Painting', 'open', 37, '3', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 3, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('27d25c53-43e2-43d8-8ba9-78c4b3c764eb', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Fantasy Painting', 'open', 38, '4', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 4, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('25833aa1-214c-45fe-8812-417fe5debe3c', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Juniors', 'closed', 1, '0', 'd522bf95-5a83-4627-860a-9475ce3cda4a', NULL, 0, false, true) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('48585670-c622-4fc4-a823-9b2dce38997b', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Historical Painting', 'closed', 2, '1', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 1, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('69171cef-595e-43c5-9965-a31e056c6cd9', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Historical Painting', 'closed', 3, '2', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 2, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('ed136782-8cd2-4c0d-9882-0dea34d0ae22', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Fantasy Painting', 'closed', 4, '3', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', NULL, 3, false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.categories (id, event_id, name, status, seq_id, class_number, level_id, class_group, presentation_order, out_of_competition, free_to_enter) VALUES ('9eb2c220-5b79-4743-ac4d-0a2a90faae10', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Fantasy Painting', 'closed', 5, '4', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', NULL, 4, false, false) ON CONFLICT DO NOTHING;


--
-- Data for Name: event_campaigns; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.event_campaigns (id, event_id, name, enrollment_open_date, enrollment_close_date) VALUES ('759bd21c-8b64-49ba-ab07-a873f67693d4', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Iscrizioni', '2026-09-02', '2026-11-30') ON CONFLICT DO NOTHING;
INSERT INTO public.event_campaigns (id, event_id, name, enrollment_open_date, enrollment_close_date) VALUES ('1c85b867-fe86-41cf-8ee9-dce91f3c0e2e', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Iscrizioni', '2026-11-24', '2027-01-30') ON CONFLICT DO NOTHING;


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.events (id, name, status, start_date, end_date) VALUES ('8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Concorso Miniature 2026', 'active', '2026-11-30', '2026-12-02') ON CONFLICT DO NOTHING;
INSERT INTO public.events (id, name, status, start_date, end_date) VALUES ('7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Concorso Pittura 2027', 'active', '2027-03-01', '2027-03-03') ON CONFLICT DO NOTHING;


--
-- Data for Name: honor_assignments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.honor_assignments (id, honor_id, category_id, display_number, model_id, assigned_by, created_at) VALUES ('d5c8d14f-40bb-499d-9337-29beb40ab064', 'a005a656-bc70-48f4-a26b-1047af88283f', '69171cef-595e-43c5-9965-a31e056c6cd9', 7, '18b8572d-a80b-4547-a963-41189936e861', 'ee9d4fb1-51ce-473a-800b-a85e8add2a53', '2026-12-01 12:24:24.404808') ON CONFLICT DO NOTHING;
INSERT INTO public.honor_assignments (id, honor_id, category_id, display_number, model_id, assigned_by, created_at) VALUES ('9e1fc0d2-d358-47d7-a29e-032312166e3c', 'cce15b0e-c627-4e14-a961-f066ad130b9e', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', 13, NULL, 'ee9d4fb1-51ce-473a-800b-a85e8add2a53', '2026-12-01 12:24:24.417968') ON CONFLICT DO NOTHING;
INSERT INTO public.honor_assignments (id, honor_id, category_id, display_number, model_id, assigned_by, created_at) VALUES ('b3b122d2-5d9e-42de-841b-08694c3b04bc', 'a3721dd7-b271-487d-b0f5-aab006f6333a', '48585670-c622-4fc4-a823-9b2dce38997b', 3, '23bca476-939e-413b-a196-a9075999b16b', 'ee9d4fb1-51ce-473a-800b-a85e8add2a53', '2026-12-01 12:24:24.421548') ON CONFLICT DO NOTHING;


--
-- Data for Name: honors; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('cce15b0e-c627-4e14-a961-f066ad130b9e', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bop', 'Best Of Painter', 1, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('a005a656-bc70-48f4-a26b-1047af88283f', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bos', 'Best Of Show', 2, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('770f19c1-a874-4e0f-b89d-b76326bb7f39', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bs', 'Best Of Sculpture', 3, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('a3721dd7-b271-487d-b0f5-aab006f6333a', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'boss', 'Best Of Standard', 4, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('4827083a-3c89-4cdf-bea5-5a1dc8fedbc5', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bomm', 'Best Of Military Modelling', 5, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('7e79f8a2-8c7e-4dcb-88e8-b16f942b7e30', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bosf', 'Best Of Sci-Fi', 6, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('4ccc8860-9911-4146-b075-1ac0d6660f6c', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bot', 'Best Of Time Chronicles', 7, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('e26698e9-6f4c-444c-8c0b-f0e9d970f3f1', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'boc', 'Best Of Creativity', 8, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('ead7fa76-adcb-4676-a230-3efcf736cd9d', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bof', 'Best Of Fantasy', 9, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('6d675379-ef29-417d-9ef3-08f9cfed9c6e', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'boh', 'Best Of Historical', 10, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('8abf7197-78ca-470b-9090-5d5eb63fd599', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'ph', 'Platinum Historical', 11, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('302989c3-b3d3-4338-9afd-b148ac3befb2', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'pf', 'Platinum Fantasy', 12, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('4f738ca3-1642-4333-9fcd-afafd24a95fc', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'pt', 'Platinum Time Chronicles', 13, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('d22aa115-3627-4528-a47e-9b4ce918d584', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'hst', 'Handmade Sculpture Trophy', 14, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('16ef23f2-2be4-43ce-a9bb-c3b30e46115f', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'mm72', 'Military Modelling 1/72 Trophy', 15, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('a5d131d2-6827-4630-ae09-0fa4c0b6154a', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'mm35', 'Military Modelling 1/35 Trophy', 16, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('fde837b3-6857-42e5-bba2-4b57343d71d3', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'act', 'Ancient Trophy', 17, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('2e33dd8e-2355-44dd-a501-7d67b2e4ffd9', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'mt', 'Medieval Trophy', 18, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('d4d5680d-5f05-443e-9a19-1779480f50ac', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'cup35', '1:35 Cup Trophy', 19, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('1eeff783-8bb7-4aea-8b78-547c5ca30244', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'rcm', 'Roma Caput Mundi Trophy', 20, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('2b23173f-9d61-41bf-8b72-a5cf87b1c6bb', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'jmt', 'Joachim Murat Trophy', 21, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('e36f00c2-a95f-4e6a-beaf-e042fc5ff34b', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'acw', 'American Civil War Trophy', 22, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('a7246b6c-21dc-411c-b4b2-10510fc06051', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'aag', 'Aldo & Giorgio Taucer Trophy', 23, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('99a6350c-c9b0-451d-ac7c-e76092b1a0f6', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'lp', 'Legio Pictorum Trophy', 24, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('6c8de5f5-51be-404f-a7f6-26dc643d17dd', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'vvw', 'Verkos Vault Wargame Trophy', 25, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('2fd39dd8-f6ac-4848-84a0-e356981b994d', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'vvc', 'Verkos Vault Cinema Trophy', 26, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('9533fd65-3aa8-43c4-a123-ec48be69379f', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'vvfs', 'Verkos Vault Fantasy Scene', 27, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;
INSERT INTO public.honors (id, event_id, code, name, sort_order, created_at) VALUES ('97c1fa3e-f8fa-48f1-beea-555c8863313a', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'ap', 'Andrea Pivato', 28, '2026-12-01 12:24:24.384392') ON CONFLICT DO NOTHING;


--
-- Data for Name: judge_assignments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.judge_assignments (id, event_id, judge_id, category_id, standing_in) VALUES ('4db9e327-dc51-4b36-a200-b69686fc5f50', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '02813907-c322-4fcd-a2cc-d70a7f73136b', NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.judge_assignments (id, event_id, judge_id, category_id, standing_in) VALUES ('0b887f6f-7a27-4552-99b0-fa78a9de3a1c', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '4942d55f-5bec-4167-82c6-7e4873a54b07', NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.judge_assignments (id, event_id, judge_id, category_id, standing_in) VALUES ('55f6bbe5-e880-494f-adc1-11aead8607eb', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.judge_assignments (id, event_id, judge_id, category_id, standing_in) VALUES ('eb383b1e-16d3-4bb2-9cae-e0ae8874da51', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '4f5c69a3-aec0-428e-ba3f-ab3b5204a405', '69171cef-595e-43c5-9965-a31e056c6cd9', true) ON CONFLICT DO NOTHING;


--
-- Data for Name: judge_completions; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: levels; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.levels (id, name, sort_order, free_to_enter) VALUES ('d522bf95-5a83-4627-860a-9475ce3cda4a', 'Juniors', 0, true) ON CONFLICT DO NOTHING;
INSERT INTO public.levels (id, name, sort_order, free_to_enter) VALUES ('20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Standard', 1, false) ON CONFLICT DO NOTHING;
INSERT INTO public.levels (id, name, sort_order, free_to_enter) VALUES ('086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Masters', 2, false) ON CONFLICT DO NOTHING;
INSERT INTO public.levels (id, name, sort_order, free_to_enter) VALUES ('b63e8de5-e285-4145-885c-2d37c8e7a3b7', 'All', 3, false) ON CONFLICT DO NOTHING;


--
-- Data for Name: member_roles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.member_roles (id, name, price) VALUES ('d8673ba4-810c-4b05-b0a5-22eab30571b2', 'Scultore', 1500) ON CONFLICT DO NOTHING;
INSERT INTO public.member_roles (id, name, price) VALUES ('560f2ec6-f642-43ad-86cc-2e566d80f98d', 'Pittore', 1500) ON CONFLICT DO NOTHING;
INSERT INTO public.member_roles (id, name, price) VALUES ('fdf0b1ae-e5c7-4848-8c95-fd88a85429b4', 'Concept Artist', 1500) ON CONFLICT DO NOTHING;
INSERT INTO public.member_roles (id, name, price) VALUES ('e728ec54-faad-4cd7-b262-8d9744d2d561', 'Art Director', 1500) ON CONFLICT DO NOTHING;


--
-- Data for Name: model_images; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: model_team_members; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.model_team_members (id, model_id, name, surname, role, role_id, email) VALUES ('1f6ee315-9adb-41cd-be31-86b551fd0ff0', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 'Karin', 'Weber', 'Scultore', 'd8673ba4-810c-4b05-b0a5-22eab30571b2', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.model_team_members (id, model_id, name, surname, role, role_id, email) VALUES ('307a97cd-f235-47e5-9330-36185a419bf7', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 'Paul', 'Steiner', 'Art Director', 'e728ec54-faad-4cd7-b262-8d9744d2d561', NULL) ON CONFLICT DO NOTHING;


--
-- Data for Name: models; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('27b16d56-d774-426e-a652-e85258d38ddf', 'b8b0b83e-03ac-430b-bf1c-e8f29dedb89f', '25833aa1-214c-45fe-8812-417fe5debe3c', 'd522bf95-5a83-4627-860a-9475ce3cda4a', 'Il mio primo cavaliere', NULL, 1, NULL, false, 1, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('53901b67-4e58-4b2d-9d42-428a5002c30f', 'b92e72c8-16c9-4db0-8515-cf875fef0180', '25833aa1-214c-45fe-8812-417fe5debe3c', 'd522bf95-5a83-4627-860a-9475ce3cda4a', 'Goblin con lanterna', NULL, 2, NULL, false, 2, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('23bca476-939e-413b-a196-a9075999b16b', 'bd153d9c-c9d4-4bf3-8930-13401d8b00cd', '48585670-c622-4fc4-a823-9b2dce38997b', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Legionario romano', NULL, 3, NULL, false, 3, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('df6c6790-ecbd-4c87-90b5-b641847f94f0', 'e3c13e95-2fa1-48da-8c0b-40898f60f304', '48585670-c622-4fc4-a823-9b2dce38997b', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Cavaliere templare', NULL, 4, NULL, false, 4, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('9fe676df-fbf9-4693-ac42-9e700b391ae4', 'eb8c287a-80e4-485a-8b65-14083f51c0f8', '48585670-c622-4fc4-a823-9b2dce38997b', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Samurai Sengoku', NULL, 5, NULL, false, 5, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('1f68995f-cec9-46b8-bcda-de9f23d765b2', '48774c1d-8ed8-4dda-a56c-49b0e1e92da9', '48585670-c622-4fc4-a823-9b2dce38997b', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Ussaro napoleonico', NULL, 6, NULL, false, 6, NULL, NULL, NULL, NULL, true) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('18b8572d-a80b-4547-a963-41189936e861', 'ae057e59-006a-4f09-9a81-52b1aec8fb11', '69171cef-595e-43c5-9965-a31e056c6cd9', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Ufficiale prussiano', NULL, 7, NULL, false, 7, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('bd55ad0d-cb65-4c67-b861-6c798d77bff0', '888fb74a-cd82-48f0-9c35-302ba85c0af4', '69171cef-595e-43c5-9965-a31e056c6cd9', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Vichingo a Lindisfarne', NULL, 8, NULL, false, 8, NULL, NULL, 'Base scolpita a mano.', NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('44a4faf2-55eb-4ede-8b59-f1a66568e91c', 'ac8b5033-aac8-4185-a4bc-c24002a816d2', '69171cef-595e-43c5-9965-a31e056c6cd9', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Granatiere della Guardia', NULL, 9, NULL, false, 9, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('f16f4d56-2c9f-43a0-9a9b-c2cfaf966ebe', 'c7f8e0a4-05f5-4d51-920a-145f79074ebf', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Drago rosso', NULL, 10, NULL, false, 10, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('7609ad60-5309-483a-824d-5cc6a3a5e83b', 'e3c13e95-2fa1-48da-8c0b-40898f60f304', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Elfo ranger', NULL, 11, NULL, false, 11, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('cf7e0b74-6034-44f7-90f0-436c634113d7', 'bd153d9c-c9d4-4bf3-8930-13401d8b00cd', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Orco guerriero', NULL, 12, NULL, false, 12, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('4abdd9c9-e5f3-4c64-9d51-3e3c80b21a91', 'ae057e59-006a-4f09-9a81-52b1aec8fb11', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Re dei non morti', NULL, 13, NULL, false, 13, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('1f7652fe-6c68-4008-bfb8-d95c472e3752', '888fb74a-cd82-48f0-9c35-302ba85c0af4', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Paladino della luce', NULL, 14, NULL, false, 14, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 'ac8b5033-aac8-4185-a4bc-c24002a816d2', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', '086c716b-a8bf-4514-84f0-e58ce3d80b7d', 'Demone degli abissi', NULL, 15, NULL, true, 15, NULL, '16T1', NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('6533fcfb-aeb4-416c-99ba-db9f5389b6a5', 'c7f8e0a4-05f5-4d51-920a-145f79074ebf', '36f960c1-c7ad-4c19-b538-e8983b1b6648', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'La ritirata di Russia', NULL, 16, NULL, false, 16, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('6dc88842-69d2-44ad-aa32-a42611e273b6', 'eb8c287a-80e4-485a-8b65-14083f51c0f8', '36f960c1-c7ad-4c19-b538-e8983b1b6648', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Imboscata nella foresta', NULL, 17, NULL, false, 17, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('cad5cfe2-c46d-46a4-8469-9cee10bfd3fe', '48774c1d-8ed8-4dda-a56c-49b0e1e92da9', '36f960c1-c7ad-4c19-b538-e8983b1b6648', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'L''ultimo bastione', NULL, 18, NULL, false, 18, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('90a95194-4be8-4cd0-b73e-402d866ad3fb', 'ac8b5033-aac8-4185-a4bc-c24002a816d2', '35d5027f-20dc-4f16-b6ca-78cb0ecd08a5', 'b63e8de5-e285-4145-885c-2d37c8e7a3b7', 'Busto fuori concorso', NULL, 19, NULL, false, 19, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('77944fb4-7509-4559-8319-091b211bed53', 'bd153d9c-c9d4-4bf3-8930-13401d8b00cd', '07412d77-734a-4315-9e23-52e016c36b58', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Bersagliere 1866', NULL, 20, NULL, false, 1, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('a89ba3fe-29a3-4b68-bd42-65f6e1fae18a', 'c7f8e0a4-05f5-4d51-920a-145f79074ebf', '35da83ed-4008-4e11-b270-0379b3a6d33b', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Strega della palude', NULL, 21, NULL, false, 2, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.models (id, user_id, category_id, level_id, name, description, code, image_url, is_team, display_number, team_id, team_code, notes, internal_notes, missing) VALUES ('7d6741db-a875-4bff-93d8-bdc21464c7d4', 'e3c13e95-2fa1-48da-8c0b-40898f60f304', '35da83ed-4008-4e11-b270-0379b3a6d33b', '20dd731b-bb8a-41f0-aea8-e324eb5a4cd8', 'Golem di pietra', NULL, 22, NULL, false, 3, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;


--
-- Data for Name: modification_requests; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.modification_requests (id, model_id, judge_id, reason, suggested_category_id, status, created_at) VALUES ('4be3851b-f585-4580-a1d1-d8dd6315d34a', '7609ad60-5309-483a-824d-5cc6a3a5e83b', '4942d55f-5bec-4167-82c6-7e4873a54b07', 'Conversione importante: andrebbe in Open Fantasy.', '17bb21c3-939a-458f-af70-21fab94c08e5', 'pending', '2026-12-01 12:24:24.445842') ON CONFLICT DO NOTHING;


--
-- Data for Name: password_resets; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.payments (id, registration_id, amount, status, provider_ref, created_at) VALUES ('58e2cacb-98bb-4459-8e27-ba4e3982058f', 'd1c1f561-3983-4680-a447-1e9d4a72be89', 1500, 'paid', 'desk-cash', '2026-12-01 12:24:23.961826') ON CONFLICT DO NOTHING;
INSERT INTO public.payments (id, registration_id, amount, status, provider_ref, created_at) VALUES ('ba093ac6-9843-4404-ac2e-fc1f72ec45fc', '98ffe35c-f9fa-47ed-87f1-6ea10ce884eb', 1500, 'paid', 'desk-cash', '2026-12-01 12:24:23.966997') ON CONFLICT DO NOTHING;
INSERT INTO public.payments (id, registration_id, amount, status, provider_ref, created_at) VALUES ('a012ed77-2123-42d5-9639-37fb9e45cd09', '17dd11df-e1e8-4598-9581-d02635848170', 1500, 'paid', 'desk-cash', '2026-12-01 12:24:23.980647') ON CONFLICT DO NOTHING;
INSERT INTO public.payments (id, registration_id, amount, status, provider_ref, created_at) VALUES ('5cda5cc6-8db4-4883-8757-a5fc174d39f8', 'afbd88db-20bb-4b38-829c-f90452dadcb5', 1500, 'paid', 'desk-cash', '2026-12-01 12:24:24.000624') ON CONFLICT DO NOTHING;


--
-- Data for Name: previous_results; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.previous_results (id, email, first_name, last_name, level_name, medal_rank, year, imported_at) VALUES ('2fb798fe-3da8-4026-b210-bf5b5c072abb', 'user1@contest.it', 'Mario', 'Rossi', 'Standard', 4, 2025, '2026-12-01 12:24:24.460731') ON CONFLICT DO NOTHING;
INSERT INTO public.previous_results (id, email, first_name, last_name, level_name, medal_rank, year, imported_at) VALUES ('26fdd547-f43f-4de8-8b94-3d5621b7f550', 'user3@contest.it', 'Giorgio', 'Verdi', 'Standard', 3, 2025, '2026-12-01 12:24:24.460731') ON CONFLICT DO NOTHING;


--
-- Data for Name: registrations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('0f0bd6cf-ddd5-41bb-b8ce-7626311c055b', 'b8b0b83e-03ac-430b-bf1c-e8f29dedb89f', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '27b16d56-d774-426e-a652-e85258d38ddf', '25833aa1-214c-45fe-8812-417fe5debe3c', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('720ba5d0-d2f7-4616-9311-994c18b301d3', 'b92e72c8-16c9-4db0-8515-cf875fef0180', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '53901b67-4e58-4b2d-9d42-428a5002c30f', '25833aa1-214c-45fe-8812-417fe5debe3c', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('fffced3e-713b-4fa5-96bf-57bc54c05232', 'e3c13e95-2fa1-48da-8c0b-40898f60f304', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'df6c6790-ecbd-4c87-90b5-b641847f94f0', '48585670-c622-4fc4-a823-9b2dce38997b', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('40a76d83-2745-43cd-909b-b9ec143da65d', 'eb8c287a-80e4-485a-8b65-14083f51c0f8', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '9fe676df-fbf9-4693-ac42-9e700b391ae4', '48585670-c622-4fc4-a823-9b2dce38997b', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('1aef6256-be61-4d88-86d3-a97e4d6c749d', '888fb74a-cd82-48f0-9c35-302ba85c0af4', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bd55ad0d-cb65-4c67-b861-6c798d77bff0', '69171cef-595e-43c5-9965-a31e056c6cd9', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('19a41215-b061-49b3-9531-e4577630dc69', 'ac8b5033-aac8-4185-a4bc-c24002a816d2', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '44a4faf2-55eb-4ede-8b59-f1a66568e91c', '69171cef-595e-43c5-9965-a31e056c6cd9', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('709674ee-4553-45c9-ae0c-a3a758904fcc', 'c7f8e0a4-05f5-4d51-920a-145f79074ebf', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'f16f4d56-2c9f-43a0-9a9b-c2cfaf966ebe', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('e6e51864-efff-4864-9d83-836ee0cbeebb', 'e3c13e95-2fa1-48da-8c0b-40898f60f304', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '7609ad60-5309-483a-824d-5cc6a3a5e83b', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('9ad7fd66-5b15-4278-b6fc-45755fff5c4f', '888fb74a-cd82-48f0-9c35-302ba85c0af4', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '1f7652fe-6c68-4008-bfb8-d95c472e3752', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('758eefb0-05f8-45a8-bf37-5597babb53ad', 'ac8b5033-aac8-4185-a4bc-c24002a816d2', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('087fc949-d896-49b4-a28f-082d61bdd00d', 'c7f8e0a4-05f5-4d51-920a-145f79074ebf', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '6533fcfb-aeb4-416c-99ba-db9f5389b6a5', '36f960c1-c7ad-4c19-b538-e8983b1b6648', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('6ba622b3-36b1-477f-a2c4-46adccbb75fc', 'eb8c287a-80e4-485a-8b65-14083f51c0f8', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '6dc88842-69d2-44ad-aa32-a42611e273b6', '36f960c1-c7ad-4c19-b538-e8983b1b6648', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('c0436f76-d263-43af-a6b7-a9cd03e4f9c7', 'ac8b5033-aac8-4185-a4bc-c24002a816d2', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '90a95194-4be8-4cd0-b73e-402d866ad3fb', '35d5027f-20dc-4f16-b6ca-78cb0ecd08a5', 'accepted', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('e75592b5-fa66-4d19-b8a7-0e361818feec', 'bd153d9c-c9d4-4bf3-8930-13401d8b00cd', '7b7ad382-de39-48aa-99f5-2d61d84b0008', '77944fb4-7509-4559-8319-091b211bed53', '07412d77-734a-4315-9e23-52e016c36b58', 'accepted', false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('b0da83bc-5f46-4900-a311-b5fe615afb1f', 'c7f8e0a4-05f5-4d51-920a-145f79074ebf', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'a89ba3fe-29a3-4b68-bd42-65f6e1fae18a', '35da83ed-4008-4e11-b270-0379b3a6d33b', 'accepted', false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('e9628d45-8874-416e-82e6-0116f0b1dfd8', 'e3c13e95-2fa1-48da-8c0b-40898f60f304', '7b7ad382-de39-48aa-99f5-2d61d84b0008', '7d6741db-a875-4bff-93d8-bdc21464c7d4', '35da83ed-4008-4e11-b270-0379b3a6d33b', 'accepted', false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('b2e8e83c-e897-4308-b27d-aa88a34f9d14', '48774c1d-8ed8-4dda-a56c-49b0e1e92da9', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '1f68995f-cec9-46b8-bcda-de9f23d765b2', '48585670-c622-4fc4-a823-9b2dce38997b', 'accepted', false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('28bee2d6-bb95-41cb-84ea-77a4860e7558', '48774c1d-8ed8-4dda-a56c-49b0e1e92da9', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'cad5cfe2-c46d-46a4-8469-9cee10bfd3fe', '36f960c1-c7ad-4c19-b538-e8983b1b6648', 'accepted', false, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('d1c1f561-3983-4680-a447-1e9d4a72be89', 'bd153d9c-c9d4-4bf3-8930-13401d8b00cd', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '23bca476-939e-413b-a196-a9075999b16b', '48585670-c622-4fc4-a823-9b2dce38997b', 'paid', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('98ffe35c-f9fa-47ed-87f1-6ea10ce884eb', 'ae057e59-006a-4f09-9a81-52b1aec8fb11', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '18b8572d-a80b-4547-a963-41189936e861', '69171cef-595e-43c5-9965-a31e056c6cd9', 'paid', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('17dd11df-e1e8-4598-9581-d02635848170', 'bd153d9c-c9d4-4bf3-8930-13401d8b00cd', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'cf7e0b74-6034-44f7-90f0-436c634113d7', 'ed136782-8cd2-4c0d-9882-0dea34d0ae22', 'paid', true, false) ON CONFLICT DO NOTHING;
INSERT INTO public.registrations (id, user_id, event_id, model_id, category_id, status, checked_in, absent) VALUES ('afbd88db-20bb-4b38-829c-f90452dadcb5', 'ae057e59-006a-4f09-9a81-52b1aec8fb11', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '4abdd9c9-e5f3-4c64-9d51-3e3c80b21a91', '9eb2c220-5b79-4743-ac4d-0a2a90faae10', 'paid', true, false) ON CONFLICT DO NOTHING;


--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: special_mentions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.special_mentions (id, event_id, model_id, title, description, awarded_by, created_at) VALUES ('b3cf59fc-5da0-4ef3-b1ed-fac24f2fbd6c', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', '27b16d56-d774-426e-a652-e85258d38ddf', 'Giovane promessa', 'Menzione della giuria per il miglior esordiente.', 'ee9d4fb1-51ce-473a-800b-a85e8add2a53', '2026-12-01 12:24:24.434503') ON CONFLICT DO NOTHING;
INSERT INTO public.special_mentions (id, event_id, model_id, title, description, awarded_by, created_at) VALUES ('3d59175e-5257-4484-8047-dccfe2767392', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'bd55ad0d-cb65-4c67-b861-6c798d77bff0', 'Premio del pubblico', NULL, 'ee9d4fb1-51ce-473a-800b-a85e8add2a53', '2026-12-01 12:24:24.434503') ON CONFLICT DO NOTHING;


--
-- Data for Name: sponsors; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.sponsors (id, event_id, name, logo_url, website_url, description, tier) VALUES ('6fd65990-8445-44ba-b87b-99922e5c0338', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Citadel Colour', NULL, NULL, NULL, 'gold') ON CONFLICT DO NOTHING;
INSERT INTO public.sponsors (id, event_id, name, logo_url, website_url, description, tier) VALUES ('998d8625-93a5-44f5-95ff-c4fbaf677e7c', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Vallejo', NULL, NULL, NULL, 'silver') ON CONFLICT DO NOTHING;
INSERT INTO public.sponsors (id, event_id, name, logo_url, website_url, description, tier) VALUES ('5fec528c-d3a6-4779-b53c-e198ec811a26', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Pennelli Toscani', NULL, 'https://example.com/pennelli', NULL, 'gold') ON CONFLICT DO NOTHING;
INSERT INTO public.sponsors (id, event_id, name, logo_url, website_url, description, tier) VALUES ('e1e34d7c-0e0f-4f7d-b799-c0e5197076b6', '8bf8a719-b3cd-461b-a004-c5ecd7c84f03', 'Basette & Co.', NULL, NULL, NULL, 'bronze') ON CONFLICT DO NOTHING;
INSERT INTO public.sponsors (id, event_id, name, logo_url, website_url, description, tier) VALUES ('84cbc1d1-837d-4e50-9d5e-59b61c54972a', '7b7ad382-de39-48aa-99f5-2d61d84b0008', 'Colori Arezzo', NULL, NULL, NULL, 'silver') ON CONFLICT DO NOTHING;


--
-- Data for Name: team_mates; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: teams; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: user_profiles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('ee9d4fb1-51ce-473a-800b-a85e8add2a53', 'Admin', 'Demo', '+39 02 1234567', 'Milano, Italia', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('02813907-c322-4fcd-a2cc-d70a7f73136b', 'Giudice', 'Demo', '+39 055 9876543', 'Firenze, Italia', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('bd153d9c-c9d4-4bf3-8930-13401d8b00cd', 'Mario', 'Rossi', '+39 06 5551234', 'Roma, Italia', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('c7f8e0a4-05f5-4d51-920a-145f79074ebf', 'Luca', 'Bianchi', '+39 011 4445678', 'Torino, Italia', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('9baf829a-ed88-477f-aa19-9a86c3faaf06', 'Marta', 'Gestori', NULL, 'Arezzo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('152646be-cded-4714-b527-46fe6fd59ca4', 'Sara', 'Accoglienza', NULL, 'Monte San Savino', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('efd0d4ee-3f75-4a7b-98bc-d05c01c115af', 'Piero', 'Presidente', NULL, 'Siena', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('4942d55f-5bec-4167-82c6-7e4873a54b07', 'Anna', 'Giudici', NULL, 'Bologna', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', 'Klaus', 'Richter', NULL, 'München', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'DE', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('4f5c69a3-aec0-428e-ba3f-ab3b5204a405', 'Elena', 'Sostituti', NULL, 'Perugia', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('e3c13e95-2fa1-48da-8c0b-40898f60f304', 'Giorgio', 'Verdi', NULL, 'Napoli', NULL, NULL, NULL, NULL, 'giorgio.paints', NULL, NULL, NULL, NULL, NULL, 'IT', true) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('eb8c287a-80e4-485a-8b65-14083f51c0f8', 'Chloé', 'Martin', NULL, 'Lyon', NULL, NULL, NULL, NULL, 'chloe.minis', NULL, 'https://example.com/chloe', NULL, NULL, NULL, 'FR', true) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('48774c1d-8ed8-4dda-a56c-49b0e1e92da9', 'Javier', 'López', NULL, 'Valencia', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'ES', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('ae057e59-006a-4f09-9a81-52b1aec8fb11', 'Tom', 'Baker', NULL, 'Leeds', NULL, NULL, NULL, NULL, 'tombaker.minis', NULL, NULL, NULL, NULL, NULL, 'GB', true) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('888fb74a-cd82-48f0-9c35-302ba85c0af4', 'Francesca', 'Neri', NULL, 'Genova', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('ac8b5033-aac8-4185-a4bc-c24002a816d2', 'Hans', 'Weber', NULL, 'Wien', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'AT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('b8b0b83e-03ac-430b-bf1c-e8f29dedb89f', 'Giulia', 'Piccoli', NULL, 'Arezzo', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;
INSERT INTO public.user_profiles (user_id, first_name, last_name, phone, city, address, emergency_contact, emergency_contact_name, avatar_url, instagram, facebook, website, patreon, pinterest, tiktok, country, public_profile) VALUES ('b92e72c8-16c9-4db0-8515-cf875fef0180', 'Leo', 'Junior', NULL, 'Firenze', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'IT', false) ON CONFLICT DO NOTHING;


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('ee9d4fb1-51ce-473a-800b-a85e8add2a53', 'admin@contest.it', 'admin', '$argon2id$v=19$m=65536,t=2,p=1$ZpKXjSX+A3YohJ08kpTY+9laci2LpXMDkD95E7ztASU$GKH04UGc2a1FAzVSgEa4ygrayfbp6rclaENSjJI4Vjk', true, 1, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('02813907-c322-4fcd-a2cc-d70a7f73136b', 'judge@contest.it', 'judge', '$argon2id$v=19$m=65536,t=2,p=1$cTHZDmxzqvqz881PAayYSTLhU8Ju5V5l9cAELoaDo5k$efYGb1JYBJ/IT60Y5qJHaVyajnjjw7ddX0PGkIUh6P0', true, 2, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('bd153d9c-c9d4-4bf3-8930-13401d8b00cd', 'user1@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$U3F4cToPLJCF1SCY+NPxVaHYQ81cV1eQQcYlaaA46CE$5fn/CezTW5a5OvuDZv90Rw8bwD2YL4VbKRp5GStprLA', true, 3, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('c7f8e0a4-05f5-4d51-920a-145f79074ebf', 'user2@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$mzzgLf2PkprCyv1UGNOS3vxU/B8LYa0/qb3D92TjiQs$R/qKGbdULviK6TEpQsuKzQHvBn6rFllsp2klJkzETts', true, 4, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('9baf829a-ed88-477f-aa19-9a86c3faaf06', 'manager@contest.it', 'manager', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 5, NULL, NULL, 'marta.manager', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('152646be-cded-4714-b527-46fe6fd59ca4', 'staff@contest.it', 'staff', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 6, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('efd0d4ee-3f75-4a7b-98bc-d05c01c115af', 'president@contest.it', 'jury_president', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 7, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('4942d55f-5bec-4167-82c6-7e4873a54b07', 'judge2@contest.it', 'judge', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 8, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', 'judge3@contest.it', 'judge', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 9, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('4f5c69a3-aec0-428e-ba3f-ab3b5204a405', 'judge4@contest.it', 'judge', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 10, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('e3c13e95-2fa1-48da-8c0b-40898f60f304', 'user3@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 11, NULL, NULL, 'giorgio.paints', NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('eb8c287a-80e4-485a-8b65-14083f51c0f8', 'user4@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 12, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('48774c1d-8ed8-4dda-a56c-49b0e1e92da9', 'user5@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 13, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('ae057e59-006a-4f09-9a81-52b1aec8fb11', 'user6@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 14, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('888fb74a-cd82-48f0-9c35-302ba85c0af4', 'user7@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 15, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('ac8b5033-aac8-4185-a4bc-c24002a816d2', 'user8@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 16, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('b8b0b83e-03ac-430b-bf1c-e8f29dedb89f', 'user9@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 17, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;
INSERT INTO public.users (id, email, role, password_hash, is_active, seq_id, privacy_accepted_at, privacy_policy_version, username, sessions_revoked_at) VALUES ('b92e72c8-16c9-4db0-8515-cf875fef0180', 'user10@contest.it', 'user', '$argon2id$v=19$m=65536,t=2,p=1$bZdjESkaDEYjzAGz36HFL221Dco3+8tu+qRhX5rCfK8$+HS2THLHEuAHJvqecqzklHLJbKp7X6NTLrZuTY2e/Pw', true, 18, NULL, NULL, NULL, NULL) ON CONFLICT DO NOTHING;


--
-- Data for Name: votes; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('2e6d6b1f-5132-44d0-90f1-d4d34e0fce8e', '02813907-c322-4fcd-a2cc-d70a7f73136b', '27b16d56-d774-426e-a652-e85258d38ddf', 3, '2026-12-01 12:24:24.033146', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('b0a816b2-7d96-411c-b682-afec88ea9e84', '4942d55f-5bec-4167-82c6-7e4873a54b07', '27b16d56-d774-426e-a652-e85258d38ddf', 3, '2026-12-01 12:24:24.033146', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('5cb51694-147d-4c5b-9617-444801bd86a1', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '27b16d56-d774-426e-a652-e85258d38ddf', 2, '2026-12-01 12:24:24.033146', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('9fea0637-e950-4615-9452-5595e163fe7c', '02813907-c322-4fcd-a2cc-d70a7f73136b', '53901b67-4e58-4b2d-9d42-428a5002c30f', 2, '2026-12-01 12:24:24.033146', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('40a3edef-574b-4068-8ae1-e0681ddf419d', '4942d55f-5bec-4167-82c6-7e4873a54b07', '53901b67-4e58-4b2d-9d42-428a5002c30f', 2, '2026-12-01 12:24:24.033146', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('73202de3-cf40-4ad5-b4e3-3f6ea4dcc6d2', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '53901b67-4e58-4b2d-9d42-428a5002c30f', 1, '2026-12-01 12:24:24.033146', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('e6d4ce87-c832-4e2c-b550-08714b859311', '02813907-c322-4fcd-a2cc-d70a7f73136b', '23bca476-939e-413b-a196-a9075999b16b', 4, '2026-12-01 12:24:24.033146', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('9d5599df-e233-4f31-9269-0950530572b6', '4942d55f-5bec-4167-82c6-7e4873a54b07', '23bca476-939e-413b-a196-a9075999b16b', 4, '2026-12-01 12:24:24.033146', 8) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('055f6c82-06bf-4e8b-a533-e5f2342828f6', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '23bca476-939e-413b-a196-a9075999b16b', 3, '2026-12-01 12:24:24.033146', 9) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('6fe5c525-a65a-462c-a491-4ebcf4338222', '02813907-c322-4fcd-a2cc-d70a7f73136b', 'df6c6790-ecbd-4c87-90b5-b641847f94f0', 3, '2026-12-01 12:24:24.033146', 10) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('8b6e4749-b4a9-44aa-8f05-764b64c3dc0c', '4942d55f-5bec-4167-82c6-7e4873a54b07', 'df6c6790-ecbd-4c87-90b5-b641847f94f0', 3, '2026-12-01 12:24:24.033146', 11) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('d0a1391a-950a-47c7-9023-935aecd65f5f', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', 'df6c6790-ecbd-4c87-90b5-b641847f94f0', 3, '2026-12-01 12:24:24.033146', 12) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('846e6f50-bc5b-4687-b143-10dae2194db6', '02813907-c322-4fcd-a2cc-d70a7f73136b', '9fe676df-fbf9-4693-ac42-9e700b391ae4', 3, '2026-12-01 12:24:24.033146', 13) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('4068f67f-ebcf-47eb-b22a-7bbb857f8d0a', '4942d55f-5bec-4167-82c6-7e4873a54b07', '9fe676df-fbf9-4693-ac42-9e700b391ae4', 2, '2026-12-01 12:24:24.033146', 14) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('d2344731-66fd-4414-89f6-f851511dfcd4', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '9fe676df-fbf9-4693-ac42-9e700b391ae4', 2, '2026-12-01 12:24:24.033146', 15) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('12e55d00-37c5-4fb5-bb60-29c4f6cd00f5', '02813907-c322-4fcd-a2cc-d70a7f73136b', '18b8572d-a80b-4547-a963-41189936e861', 4, '2026-12-01 12:24:24.033146', 16) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('1eba1164-8553-4074-ad11-5054c110c441', '4942d55f-5bec-4167-82c6-7e4873a54b07', '18b8572d-a80b-4547-a963-41189936e861', 4, '2026-12-01 12:24:24.033146', 17) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('58dd7f21-4aec-40f9-8f1f-9505e48d638d', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '18b8572d-a80b-4547-a963-41189936e861', 4, '2026-12-01 12:24:24.033146', 18) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('b1161bae-3930-4fab-b011-7b061e34290c', '02813907-c322-4fcd-a2cc-d70a7f73136b', 'bd55ad0d-cb65-4c67-b861-6c798d77bff0', 4, '2026-12-01 12:24:24.033146', 19) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('d588f658-9485-4dca-9dcf-66bcf203fe85', '4942d55f-5bec-4167-82c6-7e4873a54b07', 'bd55ad0d-cb65-4c67-b861-6c798d77bff0', 2, '2026-12-01 12:24:24.033146', 20) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('1b4c0973-bdb6-4d1e-a644-e083c5ab1a1f', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', 'bd55ad0d-cb65-4c67-b861-6c798d77bff0', 3, '2026-12-01 12:24:24.033146', 21) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('35de42f8-89d2-4dd1-b6cb-e88403fc51cb', '02813907-c322-4fcd-a2cc-d70a7f73136b', '44a4faf2-55eb-4ede-8b59-f1a66568e91c', 2, '2026-12-01 12:24:24.033146', 22) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('02b56c45-033a-4d35-abc4-808a8c4bebe1', '4942d55f-5bec-4167-82c6-7e4873a54b07', '44a4faf2-55eb-4ede-8b59-f1a66568e91c', 2, '2026-12-01 12:24:24.033146', 23) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('0639fe69-304c-4f7c-87cf-5dc1758e475e', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '44a4faf2-55eb-4ede-8b59-f1a66568e91c', 2, '2026-12-01 12:24:24.033146', 24) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('07217f49-5a9b-4617-88c9-006671fe7c52', '02813907-c322-4fcd-a2cc-d70a7f73136b', 'f16f4d56-2c9f-43a0-9a9b-c2cfaf966ebe', 4, '2026-12-01 12:24:24.033146', 25) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('687eeffd-a825-4ac2-9a25-1db566e29b54', '4942d55f-5bec-4167-82c6-7e4873a54b07', 'f16f4d56-2c9f-43a0-9a9b-c2cfaf966ebe', 3, '2026-12-01 12:24:24.033146', 26) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('50f109ec-2c3b-4942-8cc9-bed34d95248b', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', 'f16f4d56-2c9f-43a0-9a9b-c2cfaf966ebe', 3, '2026-12-01 12:24:24.033146', 27) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('2a3d1493-5c91-4b2e-98bf-5c1eab48c345', '02813907-c322-4fcd-a2cc-d70a7f73136b', '7609ad60-5309-483a-824d-5cc6a3a5e83b', 2, '2026-12-01 12:24:24.033146', 28) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('b8912170-356a-4668-8a8a-a8c62045d29e', '4942d55f-5bec-4167-82c6-7e4873a54b07', '7609ad60-5309-483a-824d-5cc6a3a5e83b', 3, '2026-12-01 12:24:24.033146', 29) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('83a1a1fd-1239-4405-be6c-2d3bf7bb2981', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '7609ad60-5309-483a-824d-5cc6a3a5e83b', 2, '2026-12-01 12:24:24.033146', 30) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('fc68bb20-61d0-4e54-861c-8759654e113f', '02813907-c322-4fcd-a2cc-d70a7f73136b', 'cf7e0b74-6034-44f7-90f0-436c634113d7', 1, '2026-12-01 12:24:24.033146', 31) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('08d88188-f050-42f0-ad3f-16e10fd312d7', '4942d55f-5bec-4167-82c6-7e4873a54b07', 'cf7e0b74-6034-44f7-90f0-436c634113d7', 1, '2026-12-01 12:24:24.033146', 32) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('bfd28856-073a-463c-b263-8bb587885335', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', 'cf7e0b74-6034-44f7-90f0-436c634113d7', 2, '2026-12-01 12:24:24.033146', 33) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('0bb12037-dd38-410f-ae65-7cb7e2991b48', '02813907-c322-4fcd-a2cc-d70a7f73136b', '4abdd9c9-e5f3-4c64-9d51-3e3c80b21a91', 4, '2026-12-01 12:24:24.033146', 34) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('756f2e4d-b295-44d4-89e3-5e1b69d9f270', '4942d55f-5bec-4167-82c6-7e4873a54b07', '4abdd9c9-e5f3-4c64-9d51-3e3c80b21a91', 4, '2026-12-01 12:24:24.033146', 35) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('9e23734b-c66f-410f-ab25-eae917dc1584', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '4abdd9c9-e5f3-4c64-9d51-3e3c80b21a91', 3, '2026-12-01 12:24:24.033146', 36) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('fbc51fd8-85d2-4c35-9976-1ae32f00b337', '02813907-c322-4fcd-a2cc-d70a7f73136b', '1f7652fe-6c68-4008-bfb8-d95c472e3752', 3, '2026-12-01 12:24:24.033146', 37) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('a332765b-d8a0-4ef7-a004-92c8beb917e3', '4942d55f-5bec-4167-82c6-7e4873a54b07', '1f7652fe-6c68-4008-bfb8-d95c472e3752', 3, '2026-12-01 12:24:24.033146', 38) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('a9fe148b-491b-4dca-9566-39ded102756d', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '1f7652fe-6c68-4008-bfb8-d95c472e3752', 3, '2026-12-01 12:24:24.033146', 39) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('037b0b8a-f31a-4cc8-9e12-6b3179d464fa', '02813907-c322-4fcd-a2cc-d70a7f73136b', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 3, '2026-12-01 12:24:24.033146', 40) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('43d4e178-3e59-4461-bc02-5c271c96c016', '4942d55f-5bec-4167-82c6-7e4873a54b07', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 4, '2026-12-01 12:24:24.033146', 41) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('e8ef54af-75e5-4f3e-a471-dd2334e963c2', '3fe28d5f-d79b-4d3f-9cfb-b24926d44b4c', '8bc1ef1f-08c1-417e-8935-9e82459bb6d7', 3, '2026-12-01 12:24:24.033146', 42) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('188390fa-042b-419a-ac52-719502ee5217', '02813907-c322-4fcd-a2cc-d70a7f73136b', '6533fcfb-aeb4-416c-99ba-db9f5389b6a5', 3, '2026-12-01 12:24:24.033146', 43) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('dba268ea-63d3-4451-90f6-57b60ee0dde7', '4942d55f-5bec-4167-82c6-7e4873a54b07', '6533fcfb-aeb4-416c-99ba-db9f5389b6a5', 3, '2026-12-01 12:24:24.033146', 44) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('3c4fed38-b2f1-42d8-8e36-3e7c4df624f3', '02813907-c322-4fcd-a2cc-d70a7f73136b', '6dc88842-69d2-44ad-aa32-a42611e273b6', 4, '2026-12-01 12:24:24.033146', 45) ON CONFLICT DO NOTHING;
INSERT INTO public.votes (id, judge_id, model_id, rank, created_at, seq) VALUES ('c1ca9bc9-40d7-4c38-8cd1-0bfba55113b9', '4942d55f-5bec-4167-82c6-7e4873a54b07', '6dc88842-69d2-44ad-aa32-a42611e273b6', 3, '2026-12-01 12:24:24.033146', 46) ON CONFLICT DO NOTHING;


--
-- Name: categories_seq_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_seq_id_seq', 38, true);


--
-- Name: users_seq_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_seq_id_seq', 18, true);


--
-- Name: votes_seq_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.votes_seq_seq', 46, true);


--
-- PostgreSQL database dump complete
--



-- Move every date by the days passed since 2026-12-01, so the scenario stays "today"
-- (first event under way with enrollment closed yesterday, second event open).
SET search_path = public;
DO $$
DECLARE
  d int := current_date - DATE '2026-12-01';
  y int := extract(year FROM current_date)::int - extract(year FROM DATE '2026-12-01')::int;
  r record;
BEGIN
  IF d = 0 THEN RETURN; END IF;
  -- The year in an event name follows its start date (right-hand sides read the old values).
  UPDATE events SET name = replace(name, extract(year FROM start_date::date)::text,
                                         extract(year FROM start_date::date + d)::text),
                    start_date = (start_date::date + d)::text, end_date = (end_date::date + d)::text;
  UPDATE event_campaigns SET enrollment_open_date = (enrollment_open_date::date + d)::text,
                             enrollment_close_date = (enrollment_close_date::date + d)::text;
  UPDATE previous_results SET year = year + y;
  FOR r IN SELECT table_name, column_name FROM information_schema.columns
           WHERE table_schema = 'public' AND data_type LIKE 'timestamp%' LOOP
    EXECUTE format('UPDATE %I SET %I = %I + make_interval(days => %s) WHERE %I IS NOT NULL',
                   r.table_name, r.column_name, r.column_name, d, r.column_name);
  END LOOP;
END
$$;
