use diesel::PgConnection;
use dotenv::dotenv;
use std::env;
use diesel::r2d2::{ConnectionManager, Pool, PooledConnection};

pub type PgPool = Pool<ConnectionManager<PgConnection>>;
pub type PgConn = PooledConnection<ConnectionManager<PgConnection>>;

#[derive(Clone)]
pub struct DbPools{
    pub write: PgPool,
    pub read: PgPool,
}

impl DbPools{
    pub fn init() -> Self{
        dotenv().expect(".env file is missing");
        let write_db_url = env::var("DATABASE_URL").expect("DATABASE_URL is missing in .env file");
        let read_db_url = env::var("REPLICA").expect("REPLICA (read db url) is missing in .env file");

        let write_manager = ConnectionManager::<PgConnection>::new(write_db_url);
        let read_manager = ConnectionManager::<PgConnection>::new(read_db_url);

        let write = Pool::builder()
            .max_size(10)
            .build(write_manager)
            .expect("Failed to create write pool");

        write.get()
            .expect("Failed to establish initial write database connection");

        println!("Connected to write database pool connection successfully");

        let read = Pool::builder()
            .max_size(25)
            .build(read_manager)
            .expect("Failed to create read pool");
        read.get()
            .expect("Failed to establish connection to read connection pool");

        println!("Connected to read database pool successfully");
        DbPools{write, read}
    }

    pub fn get_write(&self) -> PgConn{
        self.write.get().expect("Failed to get write connection")
    }

    pub fn get_read(&self) -> PgConn{
        self.read.get().expect("Failed to get read connection")
    }
}
