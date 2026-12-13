FROM python:3.12-slim-bookworm
WORKDIR /lake
COPY public ./public
COPY serve.py manifest.json check.py THREE-LICENSE.txt ./
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
EXPOSE 8787
USER 65532:65532
HEALTHCHECK --interval=30s --timeout=4s CMD python -c "import urllib.request,os; urllib.request.urlopen('http://127.0.0.1:8787/'+os.environ.get('BASE_PATH','/').strip('/').lstrip('/')+('/' if os.environ.get('BASE_PATH','/').strip('/') else '')+'healthz',timeout=3)"
CMD ["python","serve.py","--host","0.0.0.0"]
