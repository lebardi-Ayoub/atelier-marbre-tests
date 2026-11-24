<?php

namespace App\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;


#[AsCommand(
    name: 'app:test-mail',
    description: 'Test email sending'
)]
class TestMailCommand extends Command
{


    public function __construct(
        private MailerInterface $mailer
    )
    {
        parent::__construct();
    }



    protected function execute(
        InputInterface $input,
        OutputInterface $output
    ): int
    {


        try {


            $email = (new Email())

                ->from('marble.project@gmail.com')

                ->to('marble.project@gmail.com')

                ->subject('Test Symfony Mailer')

                ->html(
                    '<h2>Mailer OK</h2>
                     <p>Symfony envoie les emails</p>'
                );


            $this->mailer->send($email);



            $output->writeln(
                '<info>Email envoyé avec succès</info>'
            );


            return Command::SUCCESS;



        } catch(\Throwable $e){


            $output->writeln(
                '<error>'.$e->getMessage().'</error>'
            );


            return Command::FAILURE;

        }


    }

}