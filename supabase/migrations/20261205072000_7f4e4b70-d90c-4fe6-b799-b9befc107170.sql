DO $$
DECLARE owner_id uuid := gen_random_uuid(); other_id uuid := gen_random_uuid(); goal_id uuid := gen_random_uuid(); tx_id uuid := gen_random_uuid(); order_id text := 'security-test-' || gen_random_uuid()::text; denied boolean; claims_before text := current_setting('request.jwt.claims', true);
BEGIN
 BEGIN
  INSERT INTO public.saving_goals(id,user_id,module,goal_name,goal_amount,daily_saving) VALUES(goal_id,owner_id,'custom','Security regression fixture',100,10);
  INSERT INTO public.transactions(id,user_id,goal_id,provider_order_id,amount,fee) VALUES(tx_id,owner_id,goal_id,order_id,11,1);
  PERFORM set_config('request.jwt.claims','{}',true);
  PERFORM set_config('request.jwt.claim.sub','',true);
  denied := false;
  BEGIN PERFORM public.submit_payment_utr(order_id,'987654321012');
  EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'Sign in to submit a payment' THEN RAISE; END IF; denied := true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Anonymous caller submitted a payment'; END IF;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',other_id,'role','authenticated')::text,true);
  PERFORM set_config('request.jwt.claim.sub',other_id::text,true);
  denied := false;
  BEGIN PERFORM public.submit_payment_utr(order_id,'987654321012');
  EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'Invalid order' THEN RAISE; END IF; denied := true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Another user submitted an owner payment'; END IF;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',owner_id,'role','authenticated')::text,true);
  PERFORM set_config('request.jwt.claim.sub',owner_id::text,true);
  denied := false;
  BEGIN PERFORM public.confirm_demo_payment(order_id);
  EXCEPTION WHEN OTHERS THEN IF SQLERRM <> 'Simulated payments are disabled. Submit a real payment for review.' THEN RAISE; END IF; denied := true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Demo payment was accepted'; END IF;
  PERFORM public.submit_payment_utr(order_id,'987654321012');
  IF NOT EXISTS (SELECT 1 FROM public.transactions WHERE id=tx_id AND payment_status='submitted' AND utr='987654321012') THEN RAISE EXCEPTION 'Owner submission failed'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.saving_goals WHERE id=goal_id AND saved_amount=0) THEN RAISE EXCEPTION 'Unreviewed money was credited'; END IF;
  IF EXISTS (SELECT 1 FROM public.rewards WHERE user_id=owner_id) OR EXISTS (SELECT 1 FROM public.streaks WHERE user_id=owner_id) THEN RAISE EXCEPTION 'Unpaid reward granted'; END IF;
  RAISE EXCEPTION USING ERRCODE='ZT001', MESSAGE='Rollback successful test fixtures';
 EXCEPTION WHEN SQLSTATE 'ZT001' THEN NULL;
 END;
 IF EXISTS (SELECT 1 FROM public.transactions WHERE id=tx_id) OR EXISTS (SELECT 1 FROM public.saving_goals WHERE id=goal_id) THEN RAISE EXCEPTION 'Test fixtures were not rolled back'; END IF;
END $$;