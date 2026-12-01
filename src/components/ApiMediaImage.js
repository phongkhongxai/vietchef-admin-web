import { Image } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import useAxios from 'config/AXIOS_API';
import { mediaUrl, privateMediaPath } from 'config/media';

export default function ApiMediaImage({ src, ...props }) {
  const api = useAxios();
  const path = privateMediaPath(src);
  const [object, setObject] = useState(null);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    let objectUrl;
    api.get(path, { responseType: 'blob', signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) {
        objectUrl = URL.createObjectURL(data);
        setObject({ path, url: objectUrl });
      }
    }).catch(() => {
      if (!controller.signal.aborted) setObject(null);
    });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [api, path]);

  return <Image {...props} src={path ? (object?.path === path ? object.url : undefined) : mediaUrl(src)} />;
}
