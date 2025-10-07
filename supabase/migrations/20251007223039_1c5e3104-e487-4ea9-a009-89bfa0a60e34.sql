-- Corrigir política RLS de friend_requests
DROP POLICY IF EXISTS "Users can create friend requests" ON friend_requests;

CREATE POLICY "Users can create friend requests"
ON friend_requests
FOR INSERT
WITH CHECK (
  auth.uid() = sender_id 
  AND sender_id <> receiver_id 
  AND NOT EXISTS (
    SELECT 1
    FROM friend_requests fr
    WHERE fr.sender_id = auth.uid() 
      AND fr.receiver_id = friend_requests.receiver_id
      AND (
        fr.status = 'pending' 
        OR (fr.status = 'rejected' AND fr.rejected_at > (now() - interval '60 days'))
      )
  )
);