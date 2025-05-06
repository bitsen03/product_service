debug:
	git add .
	git commit -m 'Debug'
	git push
restart:
	git pull
	docker compose down
	docker compose up --build