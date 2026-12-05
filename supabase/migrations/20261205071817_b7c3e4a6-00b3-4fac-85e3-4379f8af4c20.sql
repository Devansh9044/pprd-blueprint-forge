CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.profiles(id, full_name, mobile_number) VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'mobile_number');
 INSERT INTO public.user_roles(user_id, role) VALUES (new.id, 'user');
 RETURN new;
END $$;

CREATE OR REPLACE FUNCTION public.confirm_demo_payment(_order_id text) RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 RAISE EXCEPTION 'Simulated payments are disabled. Submit a real payment for review.';
END $$;
REVOKE EXECUTE ON FUNCTION public.confirm_demo_payment(text) FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_payment_utr(_order_id text, _utr text) RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.transactions; u text := regexp_replace(coalesce(_utr,''), '\s', '', 'g'); caller uuid := auth.uid();
BEGIN
 IF caller IS NULL THEN RAISE EXCEPTION 'Sign in to submit a payment'; END IF;
 IF u !~ '^[0-9]{12}$' THEN RAISE EXCEPTION 'Enter the 12-digit UPI reference number (UTR)'; END IF;
 SELECT * INTO t FROM public.transactions WHERE provider_order_id=_order_id AND user_id=caller FOR UPDATE;
 IF t.id IS NULL OR t.user_id IS DISTINCT FROM caller THEN RAISE EXCEPTION 'Invalid order'; END IF;
 IF t.payment_status NOT IN ('pending','expired') THEN RAISE EXCEPTION 'This payment was already sent for checking'; END IF;
 IF t.created_at < now() - interval '24 hours' THEN RAISE EXCEPTION 'This order is too old. Start a new payment.'; END IF;
 IF EXISTS (SELECT 1 FROM public.transactions WHERE utr=u) THEN RAISE EXCEPTION 'This UPI reference number was already used'; END IF;
 UPDATE public.transactions SET utr=u, payment_status='submitted', submitted_at=now(), payment_provider='upi' WHERE id=t.id;
 RETURN json_build_object('status','submitted');
END $$;
REVOKE EXECUTE ON FUNCTION public.submit_payment_utr(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_payment_utr(text,text) TO authenticated, service_role;

DROP POLICY IF EXISTS "product images read" ON storage.objects;
CREATE POLICY "product images read" ON storage.objects FOR SELECT TO authenticated
 USING (bucket_id='product-images' AND auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'));

DO $$
BEGIN
 IF has_function_privilege('anon', 'public.submit_payment_utr(text,text)', 'EXECUTE') THEN RAISE EXCEPTION 'Anonymous reference submission remains enabled'; END IF;
 IF NOT has_function_privilege('authenticated', 'public.submit_payment_utr(text,text)', 'EXECUTE') THEN RAISE EXCEPTION 'Member reference submission unavailable'; END IF;
 IF has_function_privilege('authenticated', 'public.confirm_demo_payment(text)', 'EXECUTE') OR has_function_privilege('anon', 'public.confirm_demo_payment(text)', 'EXECUTE') THEN RAISE EXCEPTION 'Simulated credit remains enabled'; END IF;
 IF has_function_privilege('authenticated', 'public._credit_transaction(uuid)', 'EXECUTE') OR has_function_privilege('anon', 'public._credit_transaction(uuid)', 'EXECUTE') THEN RAISE EXCEPTION 'Internal credit is publicly callable'; END IF;
END $$;