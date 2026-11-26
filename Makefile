.PHONY: up down rebuild install clean

up:
	@test -f .env || { cp .env.example .env && echo "created .env from .env.example"; }
	docker compose up -d --build
	@echo "App:      http://$$(docker compose port app 3000 | sed 's/0.0.0.0/localhost/')"
	@echo "Floci S3: http://$$(docker compose port floci 4566 | sed 's/0.0.0.0/localhost/')"

down:
	docker compose down

rebuild:
	docker compose build --no-cache
	$(MAKE) up

install:
	cd server && pnpm install --frozen-lockfile
	cd client && pnpm install --frozen-lockfile

clean:
	rm -rf server/dist client/dist server/node_modules client/node_modules
