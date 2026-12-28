DELETE FROM notifications n
USING comments c
WHERE n.content_type = 'comments'
  AND n.content_id = c.id
  AND c.deleted;
