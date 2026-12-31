
FROM libretranslate/libretranslate:latest

ENV LT_LOAD_ONLY=en,hi
ENV LT_HOST=0.0.0.0

CMD sh -c "libretranslate --host 0.0.0.0 --port ${PORT:-10000} --load-only en,hi"
